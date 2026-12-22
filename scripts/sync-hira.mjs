// GitHub Actions 러너에서 HIRA 병원 목록을 수집해 Workers KV에 직접 bulk put 합니다.
// 환경변수: HIRA_API_KEY, HIRA_ENDPOINT, CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID
import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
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
const PAGE_RETRY_DELAYS_MS = [5000, 15000, 30000, 60000, 120000, 180000];
const INTER_PAGE_DELAY_MS = 2000;

class ConfigError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ConfigError';
  }
}

function sanitize(text) {
  return String(text).replace(/ServiceKey=[^&\s]+/gi, 'ServiceKey=***');
}

function formatError(err) {
  if (!(err instanceof Error)) {
    return sanitize(String(err));
  }
  const base = err.message || err.name || 'Unknown error';
  const cause = err.cause;
  if (cause && typeof cause === 'object') {
    const code = 'code' in cause && cause.code ? String(cause.code) : '';
    const causeMsg = 'message' in cause && cause.message ? String(cause.message) : '';
    const detail = [code, causeMsg].filter(Boolean).join(': ');
    if (detail) {
      return sanitize(`${base} (${detail})`);
    }
  } else if (cause !== undefined && cause !== null) {
    return sanitize(`${base} (${String(cause)})`);
  }
  return sanitize(base);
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
  if (err instanceof ConfigError) {
    return false;
  }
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
      if (baseDelayMs === undefined || !isTransientHiraError(err)) {
        throw err;
      }
      const delayMs = withJitter(baseDelayMs);
      console.warn(
        JSON.stringify({
          message: 'hira_page_fetch_retry',
          pageNo,
          attempt: attempt + 1,
          retryDelayMs: delayMs,
          error: formatError(err),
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

  const totalPages =
    firstPage.items.length >= PAGE_SIZE && firstPage.totalCount > PAGE_SIZE
      ? Math.min(MAX_PAGES, Math.ceil(firstPage.totalCount / PAGE_SIZE))
      : 1;

  console.log(
    JSON.stringify({
      message: 'hira_page_fetched',
      pageNo: 1,
      totalPages,
      count: firstPage.items.length,
      totalCount: firstPage.totalCount,
    })
  );

  for (const hosp of normalizeHiraItems(firstPage.items)) {
    deduped.set(hosp.id, hosp);
  }

  // 순차 조회: 병렬 페이지 요청이 심평원 커넥션풀 고갈(error 99)을 유발할 수 있어 직렬로 가져온다.
  for (let pageNo = 2; pageNo <= totalPages; pageNo++) {
    await delay(INTER_PAGE_DELAY_MS);
    const pageRes = await fetchHiraPageWithRetry(endpoint, encodedKey, pageNo);
    console.log(
      JSON.stringify({
        message: 'hira_page_fetched',
        pageNo,
        totalPages,
        count: pageRes.items.length,
        totalCount: pageRes.totalCount,
      })
    );
    for (const hosp of normalizeHiraItems(pageRes.items)) {
      deduped.set(hosp.id, hosp);
    }
  }

  return Array.from(deduped.values());
}

async function main() {
  const apiKey = process.env.HIRA_API_KEY?.trim();
  if (!apiKey) {
    throw new ConfigError('HIRA_API_KEY is not configured');
  }
  const endpoint = process.env.HIRA_ENDPOINT?.trim();
  if (!endpoint) {
    throw new ConfigError('HIRA_ENDPOINT is not configured');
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
    cachedCount: hospitals.length,
  };

  const rootDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
  const wranglerConfig = JSON.parse(
    await readFile(path.join(rootDir, 'apps/web/wrangler.jsonc'), 'utf8')
  );
  const namespaceId = wranglerConfig.kv_namespaces?.find((ns) => ns.binding === 'SKIN_KV')?.id;
  if (!namespaceId) {
    throw new ConfigError('SKIN_KV namespace id not found in apps/web/wrangler.jsonc');
  }

  const bulk = [
    { key: KV_CACHE_KEY, value: JSON.stringify(payload) },
    { key: KV_SYNC_STATE_KEY, value: JSON.stringify(syncState) },
  ];

  const tempDir = await mkdtemp(path.join(tmpdir(), 'hira-sync-'));
  try {
    const bulkPath = path.join(tempDir, 'bulk.json');
    await writeFile(bulkPath, JSON.stringify(bulk), 'utf8');

    await execFileAsync(
      'npx',
      ['wrangler', 'kv', 'bulk', 'put', bulkPath, `--namespace-id=${namespaceId}`, '--remote'],
      { cwd: rootDir, env: process.env }
    );
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }

  console.log(JSON.stringify({ status: 'synced', count: hospitals.length, updatedAt: nowIso }));
}

main().catch((err) => {
  console.error(formatError(err));
  process.exit(err instanceof ConfigError ? 2 : 1);
});
