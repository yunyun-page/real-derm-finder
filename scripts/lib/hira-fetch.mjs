// HIRA OpenAPI 페이지네이션 조회 공통 모듈 — sync-hira.mjs와 sync-fallback.mjs에서 공유합니다.
import { normalizeHiraItems } from '../../packages/shared/src/hospital.ts';

export const PAGE_SIZE = 500;
export const MAX_PAGES = 10;
export const SYNC_FETCH_TIMEOUT_MS = 60000;
export const PAGE_RETRY_DELAYS_MS = [5000, 15000, 30000, 60000, 120000, 180000];
export const INTER_PAGE_DELAY_MS = 2000;

export class ConfigError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ConfigError';
  }
}

export function sanitize(text) {
  return String(text).replace(/ServiceKey=[^&\s]+/gi, 'ServiceKey=***');
}

export function formatError(err) {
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

export function encodeServiceKey(rawKey) {
  const trimmed = rawKey.trim();
  return trimmed.includes('%') ? trimmed : encodeURIComponent(trimmed);
}

export async function fetchHiraJson(url, timeoutMs) {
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

export function isTransientHiraError(err) {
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

export function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function withJitter(ms) {
  return Math.round(ms * (0.85 + Math.random() * 0.3));
}

export async function fetchHiraPage(endpoint, encodedKey, pageNo) {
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

export async function fetchHiraPageWithRetry(endpoint, encodedKey, pageNo, logRetry = true) {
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
      if (logRetry) {
        console.warn(
          JSON.stringify({
            message: 'hira_page_fetch_retry',
            pageNo,
            attempt: attempt + 1,
            retryDelayMs: delayMs,
            error: formatError(err),
          })
        );
      }
      await delay(delayMs);
    }
  }
  throw lastError;
}

/**
 * 전체 페이지를 직렬로 조회해 id 기준 중복 제거한 병원 배열을 반환합니다.
 * @param {object} [opts.onPageFetched] 페이지 조회 후 (pageNo, pageRes, totalPages) 콜백
 * @param {boolean} [opts.logRetry=true] 재시도 시 retry 로그 출력 여부
 */
export async function fetchAllHiraDermatologists(endpoint, apiKey, opts = {}) {
  const deduped = new Map();
  const encodedKey = encodeServiceKey(apiKey);
  const onPageFetched = opts.onPageFetched ?? null;
  const logRetry = opts.logRetry !== false;

  const firstPage = await fetchHiraPageWithRetry(endpoint, encodedKey, 1, logRetry);
  if (firstPage.items.length === 0) {
    return [];
  }

  const totalPages =
    firstPage.items.length >= PAGE_SIZE && firstPage.totalCount > PAGE_SIZE
      ? Math.min(MAX_PAGES, Math.ceil(firstPage.totalCount / PAGE_SIZE))
      : 1;

  if (onPageFetched) onPageFetched(1, firstPage, totalPages);

  for (const hosp of normalizeHiraItems(firstPage.items)) {
    deduped.set(hosp.id, hosp);
  }

  // 순차 조회: 병렬 페이지 요청이 심평원 커넥션풀 고갈(error 99)을 유발할 수 있어 직렬로 가져온다.
  for (let pageNo = 2; pageNo <= totalPages; pageNo++) {
    await delay(INTER_PAGE_DELAY_MS);
    const pageRes = await fetchHiraPageWithRetry(endpoint, encodedKey, pageNo, logRetry);
    if (onPageFetched) onPageFetched(pageNo, pageRes, totalPages);
    for (const hosp of normalizeHiraItems(pageRes.items)) {
      deduped.set(hosp.id, hosp);
    }
  }

  return Array.from(deduped.values());
}
