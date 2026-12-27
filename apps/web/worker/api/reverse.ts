import { jsonWithCors } from './cors';

/**
 * 역지오코딩 프록시(Geocoding Proxy) — 브라우저 fetch에서 User-Agent를 설정할 수 없는 제한을 우회합니다.
 * 브라우저는 same-origin `/api/reverse`를 호출하고, Worker가 upstream(Nominatim 등)을 대신 호출하며
 * 정책에서 요구하는 User-Agent 식별 헤더를 서버 측에서 설정합니다.
 *
 * 정책 근거: operations.osmfoundation.org/policies/nominatim — "Provide a valid HTTP Referer
 * or User-Agent identifying the application (stock User-Agents as set by http libraries will
 * not do)"; Websites/Apps — "If at all possible, set up a proxy and also enable caching of
 * requests."
 */
export const GEOCODER_USER_AGENT = 'real-derm-finder/1.0 (+https://derm.yunyun.page)';

const UPSTREAM_TIMEOUT_MS = 3500;
const CACHE_TTL_MS = 3600 * 1000;
const DEFAULT_UPSTREAM_BASE = 'https://nominatim.openstreetmap.org';
const CACHE_MAX_ENTRIES = 512;

const ALLOWED_PARAMS = ['format', 'lat', 'lon', 'zoom', 'accept-language'];

interface CacheEntry {
  body: string;
  expiresAt: number;
}

interface UpstreamOutcome {
  status: number;
  text: string;
}

let upstreamCache: Map<string, CacheEntry> | null = null;
let inFlightUpstream: Map<string, Promise<UpstreamOutcome>> | null = null;

function getCache(): Map<string, CacheEntry> {
  if (!upstreamCache) upstreamCache = new Map();
  return upstreamCache;
}

function getInFlight(): Map<string, Promise<UpstreamOutcome>> {
  if (!inFlightUpstream) inFlightUpstream = new Map();
  return inFlightUpstream;
}

/**
 * 캐시 적중 시 엔트리를 Map 끝으로 이동해 LRU 순서를 유지합니다.
 * 만료된 엔트리는 즉시 제거해 Map이 무제한으로 자라는 것을 방지합니다.
 */
function cacheTouch(cache: Map<string, CacheEntry>, key: string): CacheEntry | undefined {
  const entry = cache.get(key);
  if (entry === undefined) return undefined;
  if (entry.expiresAt <= Date.now()) {
    cache.delete(key);
    return undefined;
  }
  cache.delete(key);
  cache.set(key, entry);
  return entry;
}

/**
 * 캐시에 엔트리를 기록하고 상한을 초과하면 만료 항목 우선, 가장 오래된 항목부터 제거합니다.
 */
function cacheSet(cache: Map<string, CacheEntry>, key: string, entry: CacheEntry): void {
  cache.set(key, entry);
  if (cache.size <= CACHE_MAX_ENTRIES) return;
  const now = Date.now();
  for (const [k, e] of [...cache]) {
    if (e.expiresAt <= now) cache.delete(k);
  }
  while (cache.size > CACHE_MAX_ENTRIES) {
    const oldest = cache.keys().next().value;
    if (oldest === undefined) break;
    cache.delete(oldest);
  }
}

function cacheKey(search: URLSearchParams): string {
  const keys = ALLOWED_PARAMS.filter((k) => search.has(k));
  return keys
    .map((k) => `${k}=${encodeURIComponent(search.get(k) ?? '')}`)
    .sort()
    .join('&');
}

function validateParams(search: URLSearchParams): { ok: boolean; reason?: string } {
  const format = search.get('format');
  if (format !== null && format !== 'json') {
    return { ok: false, reason: 'unsupported format' };
  }
  const lat = search.get('lat');
  const lon = search.get('lon');
  if (lat === null || lon === null) {
    return { ok: false, reason: 'lat and lon are required' };
  }
  const latNum = Number(lat);
  const lonNum = Number(lon);
  if (!Number.isFinite(latNum) || !Number.isFinite(lonNum)) {
    return { ok: false, reason: 'lat and lon must be numeric' };
  }
  if (Math.abs(latNum) > 90 || Math.abs(lonNum) > 180) {
    return { ok: false, reason: 'lat/lon out of range' };
  }
  const zoom = search.get('zoom');
  if (zoom !== null && zoom !== '') {
    const zoomNum = Number(zoom);
    if (!Number.isInteger(zoomNum) || zoomNum < 0 || zoomNum > 18) {
      return { ok: false, reason: 'zoom must be integer 0-18' };
    }
  }
  return { ok: true };
}

function callUpstream(upstreamBase: string, query: string): Promise<UpstreamOutcome> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  const base = upstreamBase.replace(/\/+$/, '');
  const upstreamUrl = `${base}/reverse?${query}`;

  return fetch(upstreamUrl, {
    signal: controller.signal,
    headers: {
      'User-Agent': GEOCODER_USER_AGENT,
      Accept: 'application/json',
      'Accept-Language': 'ko-KR,ko;q=0.9',
    },
    redirect: 'error',
  })
    .then(async (res) => {
      clearTimeout(timer);
      const text = await res.text();
      return { status: res.status, text };
    })
    .catch((err) => {
      clearTimeout(timer);
      throw err;
    });
}

export async function handleReverseGeocode(
  request: Request,
  env: { ALLOWED_ORIGINS?: string; NOMINATIM_BASE_URL?: string }
): Promise<Response> {
  const url = new URL(request.url);
  const raw = url.searchParams;

  const allowed = new URLSearchParams();
  for (const key of ALLOWED_PARAMS) {
    const value = raw.get(key);
    if (value !== null) allowed.set(key, value);
  }

  const validation = validateParams(allowed);
  if (!validation.ok) {
    return jsonWithCors(
      { error: 'invalid_request', reason: validation.reason ?? 'invalid request' },
      { status: 400 },
      request,
      env.ALLOWED_ORIGINS
    );
  }

  const key = cacheKey(allowed);
  const upstreamBase = env.NOMINATIM_BASE_URL?.trim() || DEFAULT_UPSTREAM_BASE;

  const cache = getCache();
  const cached = cacheTouch(cache, key);
  if (cached) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(cached.body);
    } catch {
      cache.delete(key);
    }
    if (parsed !== undefined) {
      return jsonWithCors(parsed, { status: 200 }, request, env.ALLOWED_ORIGINS);
    }
  }

  const inFlight = getInFlight();
  let pending = inFlight.get(key);
  if (!pending) {
    pending = callUpstream(upstreamBase, allowed.toString()).finally(() => {
      if (inFlight.get(key) === pending) inFlight.delete(key);
    });
    inFlight.set(key, pending);
  }

  let outcome: UpstreamOutcome;
  try {
    outcome = await pending;
  } catch (err) {
    inFlight.delete(key);
    const reason = err instanceof Error ? err.message : String(err);
    return jsonWithCors(
      { error: 'geocoder_unavailable', reason },
      { status: 502 },
      request,
      env.ALLOWED_ORIGINS
    );
  }

  if (outcome.status !== 200) {
    return jsonWithCors(
      { error: 'geocoder_unavailable', upstreamStatus: outcome.status },
      { status: 502 },
      request,
      env.ALLOWED_ORIGINS
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(outcome.text);
  } catch {
    return jsonWithCors(
      { error: 'geocoder_bad_response' },
      { status: 502 },
      request,
      env.ALLOWED_ORIGINS
    );
  }

  cacheSet(cache, key, { body: outcome.text, expiresAt: Date.now() + CACHE_TTL_MS });
  return jsonWithCors(parsed, { status: 200 }, request, env.ALLOWED_ORIGINS);
}
