// GitHub Actions 러너에서 HIRA 피부과 전문의 목록을 수집해 폴백 스냅샷 JSON으로 기록합니다.
// sync-hira.mjs와 동일한 쿼리(clCd=31, dgsbjtCd=14, yadmNm=피부과의원)를 재사용하되
// Workers KV bulk put 대신 apps/web/public/data/fallbackHospitals.json에 씁니다.
// 환경변수: HIRA_API_KEY, HIRA_ENDPOINT, FALLBACK_OUT(기본 apps/web/public/data/fallbackHospitals.json)
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { normalizeHiraItems } from '../packages/shared/src/hospital.ts';

const PAGE_SIZE = 500;
const MAX_PAGES = 10;
const SYNC_FETCH_TIMEOUT_MS = 60000;
const PAGE_RETRY_DELAYS_MS = [5000, 15000, 30000, 60000, 120000, 180000];
const INTER_PAGE_DELAY_MS = 2000;

class ConfigError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ConfigError';
  }
}

function encodeServiceKey(rawKey) {
  const trimmed = rawKey.trim();
  return trimmed.includes('%') ? trimmed : encodeURIComponent(trimmed);
}

async function fetchHiraJson(url, timeoutMs) {
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        throw new ConfigError(`HIRA HTTP ${response.status}`);
      }
      throw new Error(`HIRA HTTP ${response.status}`);
    }
    const text = await response.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error('HIRA returned non-JSON response');
    }
    const gwHeader = data.OpenAPI_ServiceResponse?.cmmMsgHeader;
    if (gwHeader?.returnReasonCode !== undefined && gwHeader?.returnReasonCode !== null) {
      const code = String(gwHeader.returnReasonCode);
      const message = `HIRA Gateway error ${code}: ${gwHeader.errMsg ?? gwHeader.returnAuthMsg ?? 'Unknown'}`;
      if (['20', '30', '31'].includes(code)) {
        throw new ConfigError(message);
      }
      throw new Error(message);
    }
    const resultCode = data.response?.header?.resultCode;
    if (resultCode !== undefined && resultCode !== null && String(resultCode) !== '00' && String(resultCode) !== '0') {
      throw new Error(`HIRA API error ${resultCode}: ${data.response?.header?.resultMsg ?? 'Unknown'}`);
    }
    return data;
  } finally {
    clearTimeout(timerId);
  }
}

function isTransientHiraError(err) {
  if (err instanceof ConfigError) return false;
  const message = err instanceof Error ? err.message : String(err);
  const name = err instanceof Error ? err.name : '';
  return (
    name === 'AbortError' ||
    message.includes('HIRA API error 99') ||
    message.includes('ResourceLimitException') ||
    /^HIRA HTTP (?:429|5\d\d)/.test(message) ||
    message.includes('HIRA returned non-JSON response') ||
    message.includes('HIRA Gateway error 04') ||
    message.includes('HIRA Gateway error 05') ||
    message === 'Failed to fetch' ||
    message.includes('fetch failed')
  );
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function withJitter(ms) {
  return Math.round(ms * (0.85 + Math.random() * 0.3));
}

async function fetchHiraPageWithRetry(endpoint, encodedKey, pageNo) {
  let lastError;
  for (let attempt = 0; attempt <= PAGE_RETRY_DELAYS_MS.length; attempt++) {
    try {
      return await fetchHiraPage(endpoint, encodedKey, pageNo);
    } catch (err) {
      lastError = err;
      const baseDelayMs = PAGE_RETRY_DELAYS_MS[attempt];
      if (baseDelayMs === undefined || !isTransientHiraError(err)) throw err;
      await delay(withJitter(baseDelayMs));
    }
  }
  throw lastError;
}

async function fetchHiraPage(endpoint, encodedKey, pageNo) {
  const params = new URLSearchParams({
    clCd: '31',
    dgsbjtCd: '14',
    yadmNm: '피부과의원',
    pageNo: String(pageNo),
    numOfRows: String(PAGE_SIZE),
    _type: 'json',
  });
  const url = `${endpoint}?ServiceKey=${encodedKey}&${params.toString()}`;
  const data = await fetchHiraJson(url, SYNC_FETCH_TIMEOUT_MS);
  const body = data.response?.body;
  const rawItem = body?.items?.item;
  const items = rawItem ? (Array.isArray(rawItem) ? rawItem : [rawItem]) : [];
  return { items, totalCount: Number(body?.totalCount) || 0 };
}

async function fetchAllHiraDermatologists(endpoint, apiKey) {
  const deduped = new Map();
  const encodedKey = encodeServiceKey(apiKey);
  const firstPage = await fetchHiraPageWithRetry(endpoint, encodedKey, 1);
  if (firstPage.items.length === 0) return [];
  const totalPages =
    firstPage.items.length >= PAGE_SIZE && firstPage.totalCount > PAGE_SIZE
      ? Math.min(MAX_PAGES, Math.ceil(firstPage.totalCount / PAGE_SIZE))
      : 1;
  for (const hosp of normalizeHiraItems(firstPage.items)) deduped.set(hosp.id, hosp);
  for (let pageNo = 2; pageNo <= totalPages; pageNo++) {
    await delay(INTER_PAGE_DELAY_MS);
    const pageRes = await fetchHiraPageWithRetry(endpoint, encodedKey, pageNo);
    for (const hosp of normalizeHiraItems(pageRes.items)) deduped.set(hosp.id, hosp);
  }
  return Array.from(deduped.values());
}

async function main() {
  const apiKey = process.env.HIRA_API_KEY?.trim();
  if (!apiKey) throw new ConfigError('HIRA_API_KEY is not configured');
  const endpoint = process.env.HIRA_ENDPOINT?.trim();
  if (!endpoint) throw new ConfigError('HIRA_ENDPOINT is not configured');

  const hospitals = await fetchAllHiraDermatologists(endpoint, apiKey);
  if (hospitals.length === 0) throw new Error('HIRA returned 0 dermatologists during fallback sync');

  const rootDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
  const outPath =
    process.env.FALLBACK_OUT?.trim() || path.join(rootDir, 'apps/web/public/data/fallbackHospitals.json');
  await mkdir(path.dirname(outPath), { recursive: true });
  await writeFile(outPath, `${JSON.stringify(hospitals, null, 2)}\n`, 'utf8');
  console.log(JSON.stringify({ status: 'fallback_synced', count: hospitals.length, out: outPath }));
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(err instanceof ConfigError ? 2 : 1);
});
