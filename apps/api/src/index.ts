import { calculateDistance, type HospitalsApiResponse } from '@real-derm-finder/shared';
import { handlePreflight, jsonWithCors } from './cors';
import {
  fetchAllHiraDermatologists,
  fetchNearbyFromHira,
  readCachedDermatologists,
  readSyncState,
  runScheduledSync,
  syncHiraToKv,
  writeSyncState,
} from './hiraClient';

async function verifySecret(provided: string, expected: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const [providedHash, expectedHash] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(provided)),
    crypto.subtle.digest('SHA-256', encoder.encode(expected)),
  ]);
  return crypto.subtle.timingSafeEqual(providedHash, expectedHash);
}

function extractSyncToken(request: Request): string {
  const headerToken = request.headers.get('X-Sync-Secret');
  if (headerToken) return headerToken.trim();

  const auth = request.headers.get('Authorization');
  if (auth && auth.toLowerCase().startsWith('bearer ')) {
    return auth.slice(7).trim();
  }
  return '';
}

function parseOptionalNumber(value: string | null): number | null {
  if (value === null || value.trim() === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

async function handleHealth(request: Request, env: Env): Promise<Response> {
  const [cached, syncState] = await Promise.all([
    readCachedDermatologists(env.SKIN_KV),
    readSyncState(env.SKIN_KV),
  ]);
  return jsonWithCors(
    {
      status: 'ok',
      service: 'real-derm-finder-api',
      hasApiKey: Boolean(env.HIRA_API_KEY?.trim()),
      cachedCount: cached?.hospitals.length ?? 0,
      updatedAt: cached?.updatedAt ?? null,
      syncState: syncState
        ? {
            retryCount: syncState.retryCount,
            retryAfter: syncState.retryAfter,
            lastError: syncState.lastError,
          }
        : null,
    },
    { status: 200 },
    request,
    env.ALLOWED_ORIGINS
  );
}

async function handleGetHospitals(
  request: Request,
  env: Env,
  ctx: ExecutionContext
): Promise<Response> {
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
      { status: 200, headers: { 'Cache-Control': 'public, max-age=300' } },
      request,
      env.ALLOWED_ORIGINS
    );
  }

  // 2. KV 미스 시 심평원 실시간 조회 + 백그라운드 KV 동기화
  const apiKey = env.HIRA_API_KEY?.trim();
  if (!apiKey) {
    const body: HospitalsApiResponse = {
      source: 'unconfigured',
      updatedAt: null,
      count: 0,
      hospitals: [],
      error: 'HIRA_API_KEY is not configured and KV cache is empty.',
    };
    return jsonWithCors(body, { status: 503 }, request, env.ALLOWED_ORIGINS);
  }

  try {
    const hospitals =
      !wantAll && lat !== null && lng !== null
        ? await fetchNearbyFromHira(env.HIRA_ENDPOINT, apiKey, lat, lng, radius)
        : await fetchAllHiraDermatologists(env.HIRA_ENDPOINT, apiKey);

    ctx.waitUntil(runScheduledSync(env, 'kv_miss'));

    const body: HospitalsApiResponse = {
      source: 'hira',
      updatedAt: new Date().toISOString(),
      count: hospitals.length,
      hospitals,
    };
    return jsonWithCors(body, { status: 200 }, request, env.ALLOWED_ORIGINS);
  } catch (err) {
    console.error(
      JSON.stringify({
        message: 'live_hira_fallback_failed',
        error: err instanceof Error ? err.message : String(err),
      })
    );
    ctx.waitUntil(runScheduledSync(env, 'kv_miss'));

    const body: HospitalsApiResponse = {
      source: 'unconfigured',
      updatedAt: null,
      count: 0,
      hospitals: [],
      error: 'HIRA upstream temporarily unavailable; automatic retry scheduled.',
    };
    return jsonWithCors(body, { status: 503 }, request, env.ALLOWED_ORIGINS);
  }
}

async function handleSync(request: Request, env: Env): Promise<Response> {
  const expectedSecret = env.SYNC_SECRET?.trim();
  if (!expectedSecret) {
    return jsonWithCors(
      { error: 'SYNC_SECRET is not configured on this Worker' },
      { status: 503 },
      request,
      env.ALLOWED_ORIGINS
    );
  }

  const provided = extractSyncToken(request);
  if (!provided || !(await verifySecret(provided, expectedSecret))) {
    return jsonWithCors({ error: 'Unauthorized' }, { status: 401 }, request, env.ALLOWED_ORIGINS);
  }

  try {
    const payload = await syncHiraToKv(env);
    return jsonWithCors(
      {
        status: 'synced',
        count: payload.hospitals.length,
        updatedAt: payload.updatedAt,
      },
      { status: 200 },
      request,
      env.ALLOWED_ORIGINS
    );
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    const now = Date.now();
    const [cached, state] = await Promise.all([
      readCachedDermatologists(env.SKIN_KV),
      readSyncState(env.SKIN_KV),
    ]);
    await writeSyncState(env.SKIN_KV, {
      lastSuccessAt: state?.lastSuccessAt ?? cached?.updatedAt ?? null,
      lastAttemptAt: new Date(now).toISOString(),
      retryAfter: new Date(now + 2 * 60 * 60 * 1000).toISOString(),
      retryCount: (state?.retryCount ?? 0) + 1,
      lastError: errorMessage,
    });
    console.error(
      JSON.stringify({
        message: 'sync_endpoint_failed',
        error: errorMessage,
      })
    );
    return jsonWithCors(
      { error: 'HIRA sync failed', detail: errorMessage },
      { status: 502 },
      request,
      env.ALLOWED_ORIGINS
    );
  }
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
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
        return await handleGetHospitals(request, env, ctx);
      }

      if (request.method === 'POST' && (path === '/api/sync' || path === '/sync')) {
        return await handleSync(request, env);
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

  async scheduled(controller: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
    ctx.waitUntil(runScheduledSync(env, controller.cron));
  },
} satisfies ExportedHandler<Env>;
