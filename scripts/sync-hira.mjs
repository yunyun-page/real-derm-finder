// GitHub Actions 러너에서 HIRA 병원 목록을 수집해 Workers KV에 직접 bulk put 합니다.
// 환경변수: HIRA_API_KEY, HIRA_ENDPOINT, CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID
import { execFile } from 'node:child_process';
import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

import { normalizeHiraItems } from '../packages/shared/src/hospital.ts';

const execFileAsync = promisify(execFile);

const KV_CACHE_KEY = 'hira:dermatologists:v1';
const KV_SYNC_STATE_KEY = 'hira:sync-state:v1';
const PAGE_SIZE = 500;
const MAX_PAGES = 10;
const SYNC_FETCH_TIMEOUT_MS = 60000;

function sanitize(text) {
  return String(text).replace(/ServiceKey=[^&\s]+/gi, 'ServiceKey=***');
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
      throw new Error(
        `HIRA Gateway error ${gwHeader.returnReasonCode}: ${gwHeader.errMsg ?? gwHeader.returnAuthMsg ?? 'Unknown'}`
      );
    }
    const resultCode = data.response?.header?.resultCode;
    if (
      resultCode !== undefined &&
      resultCode !== null &&
      String(resultCode) !== '00' &&
      String(resultCode) !== '0'
    ) {
      throw new Error(
        `HIRA API error ${resultCode}: ${data.response?.header?.resultMsg ?? 'Unknown'}`
      );
    }
    return data;
  } finally {
    clearTimeout(timerId);
  }
}

function isTransientHiraError(err) {
  const message = err instanceof Error ? err.message : String(err);
  const name = err instanceof Error ? err.name : '';
  return (
    name === 'AbortError' ||
    message.includes('HIRA API error 99') ||
    message.includes('ResourceLimitException') ||
    /^HIRA HTTP 5\d\d/.test(message) ||
    message === 'Failed to fetch' ||
    message.includes('fetch failed')
  );
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchHiraPageWithRetry(endpoint, encodedKey, pageNo) {
  const retryDelaysMs = [2000, 6000];
  let lastError;
  for (let attempt = 0; attempt <= retryDelaysMs.length; attempt++) {
    try {
      return await fetchHiraPage(endpoint, encodedKey, pageNo);
    } catch (err) {
      lastError = err;
      const delayMs = retryDelaysMs[attempt];
      if (delayMs === undefined || !isTransientHiraError(err)) {
        throw err;
      }
      console.warn(
        JSON.stringify({
          message: 'hira_page_fetch_retry',
          pageNo,
          attempt: attempt + 1,
          retryDelayMs: delayMs,
          error: sanitize(err instanceof Error ? err.message : String(err)),
        })
      );
      await delay(delayMs);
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
  if (firstPage.items.length === 0) {
    return [];
  }

  for (const hosp of normalizeHiraItems(firstPage.items)) {
    deduped.set(hosp.id, hosp);
  }

  if (firstPage.items.length >= PAGE_SIZE && firstPage.totalCount > PAGE_SIZE) {
    const totalPages = Math.min(MAX_PAGES, Math.ceil(firstPage.totalCount / PAGE_SIZE));
    // 순차 조회: 병렬 페이지 요청이 심평원 커넥션풀 고갈(error 99)을 유발할 수 있어 직렬로 가져온다.
    for (let pageNo = 2; pageNo <= totalPages; pageNo++) {
      const pageRes = await fetchHiraPageWithRetry(endpoint, encodedKey, pageNo);
      for (const hosp of normalizeHiraItems(pageRes.items)) {
        deduped.set(hosp.id, hosp);
      }
    }
  }

  return Array.from(deduped.values());
}

async function main() {
  const apiKey = process.env.HIRA_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('HIRA_API_KEY is not configured');
  }
  const endpoint = process.env.HIRA_ENDPOINT?.trim();
  if (!endpoint) {
    throw new Error('HIRA_ENDPOINT is not configured');
  }

  const hospitals = await fetchAllHiraDermatologists(endpoint, apiKey);
  if (hospitals.length === 0) {
    throw new Error('HIRA returned 0 dermatologists during sync');
  }

  const nowIso = new Date().toISOString();
  const payload = { updatedAt: nowIso, hospitals };
  const syncState = {
    lastSuccessAt: nowIso,
    lastAttemptAt: nowIso,
    retryAfter: null,
    retryCount: 0,
    lastError: null,
  };

  const rootDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
  const wranglerConfig = JSON.parse(
    await readFile(path.join(rootDir, 'apps/web/wrangler.jsonc'), 'utf8')
  );
  const namespaceId = wranglerConfig.kv_namespaces?.find((ns) => ns.binding === 'SKIN_KV')?.id;
  if (!namespaceId) {
    throw new Error('SKIN_KV namespace id not found in apps/web/wrangler.jsonc');
  }

  const bulk = [
    { key: KV_CACHE_KEY, value: JSON.stringify(payload) },
    { key: KV_SYNC_STATE_KEY, value: JSON.stringify(syncState) },
  ];

  const tempDir = await mkdtemp(path.join(tmpdir(), 'hira-sync-'));
  const bulkPath = path.join(tempDir, 'bulk.json');
  await writeFile(bulkPath, JSON.stringify(bulk), 'utf8');

  await execFileAsync(
    'npx',
    ['wrangler', 'kv', 'bulk', 'put', `--namespace-id=${namespaceId}`, `--path=${bulkPath}`],
    { cwd: rootDir, env: process.env, stdio: 'inherit' }
  );

  console.log(JSON.stringify({ status: 'synced', count: hospitals.length, updatedAt: nowIso }));
}

main().catch((err) => {
  console.error(sanitize(err instanceof Error ? err.message : String(err)));
  process.exit(1);
});
