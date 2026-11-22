import {
  type HiraApiItem,
  type HiraApiResponse,
  type Hospital,
  normalizeHiraItems,
} from '@real-derm-finder/shared';

export const KV_CACHE_KEY = 'hira:dermatologists:v1';
export const LEGACY_KV_CACHE_KEY = 'DERM_DATA';
const LEGACY_KV_TTL_SECONDS = 60 * 60 * 48; // 48시간 (find-real-skin TTL)
const KV_TTL_SECONDS = 60 * 60 * 48; // 48시간 유지 (일일 Cron 갱신 실패 대비 여유분)
const PAGE_SIZE = 500;
const MAX_PAGES = 10;
const FETCH_TIMEOUT_MS = 8000;

export interface CachedDermatologistsPayload {
  updatedAt: string | null;
  hospitals: Hospital[];
}

export function encodeServiceKey(rawKey: string): string {
  const trimmed = rawKey.trim();
  // 공공데이터포털 Encoding 키(% 포함)와 Decoding 키 모두 이중 인코딩 없이 처리
  return trimmed.includes('%') ? trimmed : encodeURIComponent(trimmed);
}

async function fetchHiraJson(url: string): Promise<HiraApiResponse> {
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      throw new Error(`HIRA HTTP ${response.status}`);
    }
    return (await response.json()) as HiraApiResponse;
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
    yadmNm: '피부과의원',
    xPos: String(lng),
    yPos: String(lat),
    radius: String(radius),
    numOfRows: '1000',
    _type: 'json',
  });

  const url = `${endpoint}?ServiceKey=${encodeServiceKey(apiKey)}&${params.toString()}`;
  const data = await fetchHiraJson(url);
  return normalizeHiraItems(data.response?.body?.items?.item, lat, lng);
}

export async function fetchAllHiraDermatologists(
  endpoint: string,
  apiKey: string
): Promise<Hospital[]> {
  const deduped = new Map<string, Hospital>();
  const encodedKey = encodeServiceKey(apiKey);

  for (let page = 1; page <= MAX_PAGES; page++) {
    const params = new URLSearchParams({
      yadmNm: '피부과의원',
      pageNo: String(page),
      numOfRows: String(PAGE_SIZE),
      _type: 'json',
    });

    const url = `${endpoint}?ServiceKey=${encodedKey}&${params.toString()}`;
    const data = await fetchHiraJson(url);
    const body = data.response?.body;
    const rawItem = body?.items?.item;

    if (!rawItem) break;

    const rawList: HiraApiItem[] = Array.isArray(rawItem) ? rawItem : [rawItem];
    const normalized = normalizeHiraItems(rawList);
    for (const hosp of normalized) {
      deduped.set(hosp.id, hosp);
    }

    const totalCount = Number(body?.totalCount) || 0;
    if (rawList.length < PAGE_SIZE || (totalCount > 0 && page * PAGE_SIZE >= totalCount)) {
      break;
    }
  }

  return Array.from(deduped.values());
}

function parseLegacyHiraPayload(
  raw: HiraApiResponse | null,
  updatedAt: string | null
): CachedDermatologistsPayload | null {
  const rawItem = raw?.response?.body?.items?.item;
  if (!rawItem) return null;

  const hospitals = normalizeHiraItems(rawItem);
  if (hospitals.length === 0) return null;

  return {
    updatedAt,
    hospitals,
  };
}

export async function readCachedDermatologists(
  kv: KVNamespace
): Promise<CachedDermatologistsPayload | null> {
  try {
    const payload = await kv.get<CachedDermatologistsPayload>(KV_CACHE_KEY, 'json');
    if (payload && Array.isArray(payload.hospitals) && payload.hospitals.length > 0) {
      return payload;
    }

    const [legacyRaw, keyList] = await Promise.all([
      kv.get<HiraApiResponse>(LEGACY_KV_CACHE_KEY, 'json'),
      kv.list({ prefix: LEGACY_KV_CACHE_KEY, limit: 5 }),
    ]);
    const keyMeta = keyList.keys.find((k) => k.name === LEGACY_KV_CACHE_KEY);
    const updatedAt =
      typeof keyMeta?.expiration === 'number'
        ? new Date((keyMeta.expiration - LEGACY_KV_TTL_SECONDS) * 1000).toISOString()
        : null;
    return parseLegacyHiraPayload(legacyRaw, updatedAt);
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

export async function fetchFromLegacyWorker(
  legacyService: Fetcher,
  forceSync = false
): Promise<CachedDermatologistsPayload | null> {
  try {
    if (forceSync) {
      const syncRes = await legacyService.fetch('https://find-real-skin.internal/sync');
      if (!syncRes.ok) {
        throw new Error(`Legacy worker /sync returned HTTP ${syncRes.status}`);
      }
    }

    const res = await legacyService.fetch('https://find-real-skin.internal/');
    if (!res.ok) return null;

    const raw = (await res.json()) as HiraApiResponse;
    return parseLegacyHiraPayload(raw, new Date().toISOString());
  } catch (err) {
    console.error(
      JSON.stringify({
        message: 'legacy_worker_fetch_failed',
        forceSync,
        error: err instanceof Error ? err.message : String(err),
      })
    );
    return null;
  }
}

export async function syncHiraToKv(env: Env): Promise<CachedDermatologistsPayload> {
  const apiKey = env.HIRA_API_KEY?.trim();
  if (!apiKey) {
    if (env.LEGACY_HIRA) {
      const syncRes = await env.LEGACY_HIRA.fetch('https://find-real-skin.internal/sync');
      if (!syncRes.ok) {
        throw new Error(`Legacy worker /sync failed with HTTP ${syncRes.status}`);
      }

      const cached =
        (await readCachedDermatologists(env.SKIN_KV)) ??
        (await fetchFromLegacyWorker(env.LEGACY_HIRA, false));
      if (!cached || cached.hospitals.length === 0) {
        throw new Error('Legacy worker returned 0 dermatologists during sync');
      }

      return {
        updatedAt: cached.updatedAt ?? new Date().toISOString(),
        hospitals: cached.hospitals,
      };
    }

    throw new Error('HIRA_API_KEY secret is not configured');
  }

  const hospitals = await fetchAllHiraDermatologists(env.HIRA_ENDPOINT, apiKey);
  if (hospitals.length === 0) {
    throw new Error('HIRA returned 0 dermatologists during sync');
  }

  const payload: CachedDermatologistsPayload = {
    updatedAt: new Date().toISOString(),
    hospitals,
  };

  await env.SKIN_KV.put(KV_CACHE_KEY, JSON.stringify(payload), {
    expirationTtl: KV_TTL_SECONDS,
  });

  console.log(
    JSON.stringify({
      message: 'hira_kv_synced',
      count: hospitals.length,
      updatedAt: payload.updatedAt,
    })
  );

  return payload;
}
