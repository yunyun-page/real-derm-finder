import {
  type HiraApiItem,
  type HiraApiResponse,
  type Hospital,
  normalizeHiraItems,
} from '@real-derm-finder/shared';

export const KV_CACHE_KEY = 'hira:dermatologists:v1';
export const KV_SYNC_STATE_KEY = 'hira:sync-state:v1';
const KV_TTL_SECONDS = 60 * 60 * 24 * 7; // 7일 유지 (장기 장애 시에도 마지막 정상 캐시 보호)
const NORMAL_REFRESH_INTERVAL_MS = 22 * 60 * 60 * 1000; // 22시간
const RETRY_INTERVAL_MS = 2 * 60 * 60 * 1000; // 장애 시 2시간 뒤 재시도
const MAX_RETRIES_PER_CYCLE = 6;
const RETRY_COOLDOWN_MS = 12 * 60 * 60 * 1000;
const PAGE_SIZE = 500;
const MAX_PAGES = 10;
const INTERACTIVE_FETCH_TIMEOUT_MS = 10000;
const SYNC_FETCH_TIMEOUT_MS = 25000;

export interface CachedDermatologistsPayload {
  updatedAt: string;
  hospitals: Hospital[];
}

export interface SyncState {
  lastSuccessAt: string | null;
  lastAttemptAt: string | null;
  retryAfter: string | null;
  retryCount: number;
  lastError: string | null;
}

interface HiraGatewayResponse extends HiraApiResponse {
  OpenAPI_ServiceResponse?: {
    cmmMsgHeader?: {
      errMsg?: string;
      returnAuthMsg?: string;
      returnReasonCode?: string | number;
    };
  };
}

export function encodeServiceKey(rawKey: string): string {
  const trimmed = rawKey.trim();
  // 공공데이터포털 Encoding 키(% 포함)와 Decoding 키 모두 이중 인코딩 없이 처리
  return trimmed.includes('%') ? trimmed : encodeURIComponent(trimmed);
}

async function fetchHiraJson(url: string, timeoutMs: number): Promise<HiraApiResponse> {
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'Mozilla/5.0',
      },
    });
    if (!response.ok) {
      throw new Error(`HIRA HTTP ${response.status}`);
    }

    const text = await response.text();
    let data: HiraGatewayResponse;
    try {
      data = JSON.parse(text) as HiraGatewayResponse;
    } catch {
      throw new Error(`HIRA returned non-JSON response: ${text.slice(0, 120)}`);
    }

    const gwHeader = data.OpenAPI_ServiceResponse?.cmmMsgHeader;
    if (gwHeader?.returnReasonCode !== undefined && gwHeader?.returnReasonCode !== null) {
      throw new Error(
        `HIRA Gateway error ${gwHeader.returnReasonCode}: ${gwHeader.errMsg ?? gwHeader.returnAuthMsg ?? 'Unknown'}`
      );
    }

    const resultCode = data.response?.header?.resultCode as string | number | undefined;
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

export async function fetchNearbyFromHira(
  endpoint: string,
  apiKey: string,
  lat: number,
  lng: number,
  radius: number
): Promise<Hospital[]> {
  const params = new URLSearchParams({
    clCd: '31',
    dgsbjtCd: '14',
    yadmNm: '피부과의원',
    xPos: String(lng),
    yPos: String(lat),
    radius: String(radius),
    numOfRows: '1000',
    _type: 'json',
  });

  const url = `${endpoint}?ServiceKey=${encodeServiceKey(apiKey)}&${params.toString()}`;
  const data = await fetchHiraJson(url, INTERACTIVE_FETCH_TIMEOUT_MS);
  return normalizeHiraItems(data.response?.body?.items?.item, lat, lng);
}

function isTransientHiraError(err: unknown): boolean {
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

async function delay(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchHiraPageWithRetry(
  endpoint: string,
  encodedKey: string,
  pageNo: number
): Promise<{ items: HiraApiItem[]; totalCount: number }> {
  const retryDelaysMs = [2000, 6000];
  let lastError: unknown;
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
          error: err instanceof Error ? err.message : String(err),
        })
      );
      await delay(delayMs);
    }
  }
  throw lastError;
}

async function fetchHiraPage(
  endpoint: string,
  encodedKey: string,
  pageNo: number
): Promise<{ items: HiraApiItem[]; totalCount: number }> {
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
  const items: HiraApiItem[] = rawItem ? (Array.isArray(rawItem) ? rawItem : [rawItem]) : [];
  return {
    items,
    totalCount: Number(body?.totalCount) || 0,
  };
}

export async function fetchAllHiraDermatologists(
  endpoint: string,
  apiKey: string
): Promise<Hospital[]> {
  const deduped = new Map<string, Hospital>();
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

export async function readCachedDermatologists(
  kv: KVNamespace
): Promise<CachedDermatologistsPayload | null> {
  try {
    const payload = await kv.get<CachedDermatologistsPayload>(KV_CACHE_KEY, 'json');
    if (payload && Array.isArray(payload.hospitals) && payload.hospitals.length > 0) {
      return payload;
    }
    return null;
  } catch (err) {
    console.error(
      JSON.stringify({
        message: 'kv_read_failed',
        error: err instanceof Error ? err.message : String(err),
      })
    );
    return null;
  }
}

export async function readSyncState(kv: KVNamespace): Promise<SyncState | null> {
  try {
    const state = await kv.get<SyncState>(KV_SYNC_STATE_KEY, 'json');
    return state ?? null;
  } catch (err) {
    console.error(
      JSON.stringify({
        message: 'sync_state_read_failed',
        error: err instanceof Error ? err.message : String(err),
      })
    );
    return null;
  }
}

export async function writeSyncState(kv: KVNamespace, state: SyncState): Promise<void> {
  try {
    await kv.put(KV_SYNC_STATE_KEY, JSON.stringify(state), {
      expirationTtl: KV_TTL_SECONDS,
    });
  } catch (err) {
    console.error(
      JSON.stringify({
        message: 'sync_state_write_failed',
        error: err instanceof Error ? err.message : String(err),
      })
    );
  }
}

export async function syncHiraToKv(env: Env): Promise<CachedDermatologistsPayload> {
  const apiKey = env.HIRA_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('HIRA_API_KEY secret is not configured');
  }

  const hospitals = await fetchAllHiraDermatologists(env.HIRA_ENDPOINT, apiKey);
  if (hospitals.length === 0) {
    throw new Error('HIRA returned 0 dermatologists during sync');
  }

  const nowIso = new Date().toISOString();
  const payload: CachedDermatologistsPayload = {
    updatedAt: nowIso,
    hospitals,
  };

  await env.SKIN_KV.put(KV_CACHE_KEY, JSON.stringify(payload), {
    expirationTtl: KV_TTL_SECONDS,
  });

  await writeSyncState(env.SKIN_KV, {
    lastSuccessAt: nowIso,
    lastAttemptAt: nowIso,
    retryAfter: null,
    retryCount: 0,
    lastError: null,
  });

  console.log(
    JSON.stringify({
      message: 'hira_kv_synced',
      count: hospitals.length,
      updatedAt: nowIso,
    })
  );

  return payload;
}

export async function runScheduledSync(env: Env, cron: string): Promise<void> {
  const now = Date.now();
  const [cached, state] = await Promise.all([
    readCachedDermatologists(env.SKIN_KV),
    readSyncState(env.SKIN_KV),
  ]);

  const lastSuccessMs = state?.lastSuccessAt ? Date.parse(state.lastSuccessAt) : NaN;
  if (cached && Number.isFinite(lastSuccessMs) && now - lastSuccessMs < NORMAL_REFRESH_INTERVAL_MS) {
    console.log(
      JSON.stringify({
        message: 'scheduled_sync_skipped_fresh',
        cron,
        lastSuccessAt: state?.lastSuccessAt,
      })
    );
    return;
  }

  const retryAfterMs = state?.retryAfter ? Date.parse(state.retryAfter) : NaN;
  if (Number.isFinite(retryAfterMs) && now < retryAfterMs) {
    console.log(
      JSON.stringify({
        message: 'scheduled_sync_waiting_retry',
        cron,
        retryAfter: state?.retryAfter,
        retryCount: state?.retryCount ?? 0,
      })
    );
    return;
  }

  const lastAttemptMs = state?.lastAttemptAt ? Date.parse(state.lastAttemptAt) : NaN;
  if (
    (state?.retryCount ?? 0) >= MAX_RETRIES_PER_CYCLE &&
    Number.isFinite(lastAttemptMs) &&
    now - lastAttemptMs < RETRY_COOLDOWN_MS
  ) {
    console.log(
      JSON.stringify({
        message: 'scheduled_sync_cooldown',
        cron,
        retryCount: state?.retryCount ?? 0,
        lastAttemptAt: state?.lastAttemptAt,
      })
    );
    return;
  }

  try {
    await syncHiraToKv(env);
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    const nowIso = new Date(now).toISOString();
    const nextRetryAt = new Date(now + RETRY_INTERVAL_MS).toISOString();
    const nextRetryCount = (state?.retryCount ?? 0) + 1;

    await writeSyncState(env.SKIN_KV, {
      lastSuccessAt: state?.lastSuccessAt ?? cached?.updatedAt ?? null,
      lastAttemptAt: nowIso,
      retryAfter: nextRetryAt,
      retryCount: nextRetryCount,
      lastError: errorMessage,
    });

    console.error(
      JSON.stringify({
        message: 'scheduled_sync_failed_will_retry',
        cron,
        retryCount: nextRetryCount,
        retryAfter: nextRetryAt,
        error: errorMessage,
      })
    );
  }
}
