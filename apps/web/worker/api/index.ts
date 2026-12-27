import { calculateDistance, type HospitalsApiResponse } from '@real-derm-finder/shared';
import { handlePreflight, jsonWithCors } from './cors';
import { readCachedDermatologists, readSyncState } from './hiraClient';
import { handleReverseGeocode } from './reverse';

function parseOptionalNumber(value: string | null): number | null {
  if (value === null || value.trim() === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function isDataStale(updatedAt: string | null): boolean {
  if (!updatedAt) return true;
  try {
    const updated = new Date(updatedAt).getTime();
    if (Number.isNaN(updated)) return true;
    const ageMs = Date.now() - updated;
    return ageMs > 48 * 60 * 60 * 1000;
  } catch {
    return true;
  }
}

async function handleHealth(request: Request, env: Env): Promise<Response> {
  const syncState = await readSyncState(env.SKIN_KV);
  const hasCachedCount =
    typeof syncState?.cachedCount === 'number' && Number.isFinite(syncState.cachedCount);

  let cachedCount: number;
  let updatedAt: string | null;

  if (hasCachedCount && syncState) {
    cachedCount = syncState.cachedCount!;
    updatedAt = syncState.lastSuccessAt ?? null;
  } else {
    const cached = await readCachedDermatologists(env.SKIN_KV);
    cachedCount = cached?.hospitals.length ?? 0;
    updatedAt = cached?.updatedAt ?? null;
  }

  const retryCount = syncState?.retryCount ?? 0;
  const degraded =
    isDataStale(updatedAt) || retryCount >= 3 || cachedCount === 0;

  return jsonWithCors(
    {
      status: 'ok',
      service: 'real-derm-finder',
      cachedCount,
      updatedAt,
      degraded,
      syncState: syncState
        ? {
            retryCount: syncState.retryCount,
            retryAfter: syncState.retryAfter,
          }
        : null,
    },
    { status: 200 },
    request,
    env.ALLOWED_ORIGINS
  );
}

async function handleGetHospitals(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const wantAll = url.searchParams.get('all') === 'true';
  const lat = parseOptionalNumber(url.searchParams.get('lat') ?? url.searchParams.get('yPos'));
  const lng = parseOptionalNumber(url.searchParams.get('lng') ?? url.searchParams.get('xPos'));
  const rawRadius = parseOptionalNumber(url.searchParams.get('radius'));
  const radius = rawRadius !== null && rawRadius > 0 ? Math.min(rawRadius, 50000) : 3000;

  // 1. Workers KV 캐시 우선 조회
  const cached = await readCachedDermatologists(env.SKIN_KV);
  if (cached) {
    let resultList = cached.hospitals;

    if (!wantAll && lat !== null && lng !== null) {
      const withDistance = cached.hospitals.map((hosp) => ({
        ...hosp,
        distance: calculateDistance(lat, lng, hosp.lat, hosp.lng),
      }));

      let nearby = withDistance.filter((h) => (h.distance ?? 0) <= radius);
      if (nearby.length === 0) {
        nearby = withDistance.filter((h) => (h.distance ?? 0) <= Math.max(radius, 15000));
      }
      nearby.sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));
      resultList = nearby;
    }

    const body: HospitalsApiResponse = {
      source: 'kv',
      updatedAt: cached.updatedAt,
      count: resultList.length,
      hospitals: resultList,
    };
    return jsonWithCors(
      body,
      { status: 200, headers: { 'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400' } },
      request,
      env.ALLOWED_ORIGINS
    );
  }

  // 2. KV 미스 시: 즉시 503을 반환한다. 캐시는 GitHub Actions 동기화가 채운다.
  // 웹 클라이언트는 4초 타임아웃 후 내장 폴백 스냅샷으로 전환한다.
  const body: HospitalsApiResponse = {
    source: 'unconfigured',
    updatedAt: null,
    count: 0,
    hospitals: [],
    error: 'Hospital cache is empty.',
  };
  return jsonWithCors(body, { status: 503 }, request, env.ALLOWED_ORIGINS);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return handlePreflight(request, env.ALLOWED_ORIGINS);
    }

    const url = new URL(request.url);
    const path = url.pathname;

    console.log(
      JSON.stringify({
        message: 'api_request',
        method: request.method,
        path,
      })
    );

    try {
      if (request.method === 'GET' && (path === '/api/health' || path === '/health')) {
        return await handleHealth(request, env);
      }

      if (request.method === 'GET' && (path === '/api/hospitals' || path === '/')) {
        return await handleGetHospitals(request, env);
      }

      if (request.method === 'GET' && path === '/api/reverse') {
        return await handleReverseGeocode(request, env);
      }

      return jsonWithCors({ error: 'Not found' }, { status: 404 }, request, env.ALLOWED_ORIGINS);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      console.error(
        JSON.stringify({
          message: 'api_unhandled_error',
          path,
          error: errorMessage,
        })
      );
      return jsonWithCors(
        { error: 'Internal server error' },
        { status: 500 },
        request,
        env.ALLOWED_ORIGINS
      );
    }
  },
} satisfies ExportedHandler<Env>;
