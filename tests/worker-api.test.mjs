import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { beforeEach, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  ISOLATE_CACHE_TTL_MS,
  KV_CACHE_KEY,
  KV_DERMATOLOGISTS_CACHE_TTL_SECONDS,
  KV_SYNC_STATE_CACHE_TTL_SECONDS,
  KV_SYNC_STATE_KEY,
  readCachedDermatologists,
  readSyncState,
  resetIsolateCache,
} from '../apps/web/worker/api/hiraClient.ts';
import apiWorker from '../apps/web/worker/api/index.ts';

const SAMPLE_HOSPITALS = [
  {
    id: 'hosp-1',
    name: '서울피부과의원',
    specialistCount: 2,
    doctors: [],
    category: '의원 (피부과 전문의)',
    address: '서울특별시 중구 세종대로 110',
    addressDetail: '3층',
    lat: 37.5665,
    lng: 126.978,
    tel: '02-1111-2222',
    openingHours: '',
    isOpen: true,
    specialties: [],
    treatments: [],
    hasInsuranceClaim: false,
    parking: false,
    stationInfo: '시청역 인근',
  },
  {
    id: 'hosp-2',
    name: '광화문피부과의원',
    specialistCount: 1,
    doctors: [],
    category: '의원 (피부과 전문의)',
    address: '서울특별시 종로구 세종대로 175',
    addressDetail: '5층',
    lat: 37.572,
    lng: 126.9769,
    tel: '02-3333-4444',
    openingHours: '',
    isOpen: true,
    specialties: [],
    treatments: [],
    hasInsuranceClaim: false,
    parking: false,
    stationInfo: '광화문역 인근',
  },
];

const SAMPLE_PAYLOAD = {
  updatedAt: '2026-12-22T00:00:00.000Z',
  hospitals: SAMPLE_HOSPITALS,
};

const SAMPLE_SYNC_STATE = {
  lastSuccessAt: '2026-12-22T00:00:00.000Z',
  lastAttemptAt: '2026-12-22T00:00:00.000Z',
  retryAfter: null,
  retryCount: 0,
  lastError: null,
  cachedCount: SAMPLE_HOSPITALS.length,
};

function createMockKv(entries = {}, overrides = {}) {
  const calls = [];
  const kv = {
    async get(key, options) {
      calls.push({ key, options });
      if (overrides.onGet) {
        return overrides.onGet(key, options);
      }
      const value = Object.prototype.hasOwnProperty.call(entries, key) ? entries[key] : null;
      return value === null ? null : structuredClone(value);
    },
  };
  return { kv, calls };
}

describe('hiraClient KV caching and TTL behavior', () => {
  beforeEach(() => {
    resetIsolateCache();
  });

  it('caches readCachedDermatologists in isolate memory for 300s and passes cacheTtl: 3600', async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: 1_000_000 });
    const { kv, calls } = createMockKv({ [KV_CACHE_KEY]: SAMPLE_PAYLOAD });

    const first = await readCachedDermatologists(kv);
    const second = await readCachedDermatologists(kv);
    t.mock.timers.tick(ISOLATE_CACHE_TTL_MS - 1);
    const third = await readCachedDermatologists(kv);

    assert.equal(calls.length, 1, 'warm calls within 300s TTL must not trigger additional kv.get');
    assert.deepEqual(calls[0], {
      key: KV_CACHE_KEY,
      options: { type: 'json', cacheTtl: KV_DERMATOLOGISTS_CACHE_TTL_SECONDS },
    });
    assert.equal(KV_DERMATOLOGISTS_CACHE_TTL_SECONDS, 3600);
    assert.deepEqual(first, SAMPLE_PAYLOAD);
    assert.equal(second, first);
    assert.equal(third, first);

    // Expire isolate cache after 300s and verify refresh occurs
    t.mock.timers.tick(1);
    const fourth = await readCachedDermatologists(kv);
    assert.equal(calls.length, 2, 'expired isolate cache must refresh from KV');
    assert.deepEqual(fourth, SAMPLE_PAYLOAD);
  });

  it('deduplicates concurrent cold calls to readCachedDermatologists', async () => {
    let resolveKv;
    const kvPromise = new Promise((resolve) => {
      resolveKv = resolve;
    });
    const { kv, calls } = createMockKv(
      {},
      {
        onGet: () => kvPromise,
      }
    );

    const p1 = readCachedDermatologists(kv);
    const p2 = readCachedDermatologists(kv);
    const p3 = readCachedDermatologists(kv);

    assert.equal(calls.length, 1, 'concurrent cold calls must share a single in-flight kv.get');

    resolveKv(structuredClone(SAMPLE_PAYLOAD));
    const [r1, r2, r3] = await Promise.all([p1, p2, p3]);
    assert.deepEqual(r1, SAMPLE_PAYLOAD);
    assert.equal(r2, r1);
    assert.equal(r3, r1);
  });

  it('does not cache null results, empty lists, or KV read errors', async (t) => {
    t.mock.method(console, 'error', () => {});
    let attempt = 0;
    const { kv, calls } = createMockKv(
      {},
      {
        onGet: async () => {
          attempt += 1;
          if (attempt === 1) return null;
          if (attempt === 2) return { updatedAt: '2026-12-22T00:00:00.000Z', hospitals: [] };
          if (attempt === 3) throw new Error('transient KV outage');
          return structuredClone(SAMPLE_PAYLOAD);
        },
      }
    );

    assert.equal(await readCachedDermatologists(kv), null);
    assert.equal(await readCachedDermatologists(kv), null);
    assert.equal(await readCachedDermatologists(kv), null);
    assert.equal(calls.length, 3, 'null, empty, and error responses must not be cached');

    const recovered = await readCachedDermatologists(kv);
    assert.deepEqual(recovered, SAMPLE_PAYLOAD);
    assert.equal(calls.length, 4);

    // Subsequent call after recovery should now hit isolate cache
    const cached = await readCachedDermatologists(kv);
    assert.equal(cached, recovered);
    assert.equal(calls.length, 4);
  });

  it('passes cacheTtl: 300 in readSyncState', async () => {
    const { kv, calls } = createMockKv({ [KV_SYNC_STATE_KEY]: SAMPLE_SYNC_STATE });

    const state = await readSyncState(kv);
    assert.deepEqual(state, SAMPLE_SYNC_STATE);
    assert.equal(calls.length, 1);
    assert.deepEqual(calls[0], {
      key: KV_SYNC_STATE_KEY,
      options: { type: 'json', cacheTtl: KV_SYNC_STATE_CACHE_TTL_SECONDS },
    });
    assert.equal(KV_SYNC_STATE_CACHE_TTL_SECONDS, 300);
  });
});

describe('Worker API /api/health and /api/hospitals handlers', () => {
  beforeEach(() => {
    resetIsolateCache();
  });

  it('serves /api/health from syncState without reading hira:dermatologists:v1 when cachedCount is present', async (t) => {
    t.mock.method(console, 'log', () => {});
    const { kv, calls } = createMockKv({
      [KV_CACHE_KEY]: SAMPLE_PAYLOAD,
      [KV_SYNC_STATE_KEY]: SAMPLE_SYNC_STATE,
    });
    const env = { SKIN_KV: kv, ALLOWED_ORIGINS: 'https://app.example.com' };

    const req = new Request('https://example.com/api/health', {
      headers: { Origin: 'https://app.example.com' },
    });
    const res = await apiWorker.fetch(req, env);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('Access-Control-Allow-Origin'), 'https://app.example.com');
    assert.equal(res.headers.get('Vary'), 'Origin');

    const body = await res.json();
    assert.deepEqual(body, {
      status: 'ok',
      service: 'real-derm-finder',
      cachedCount: SAMPLE_HOSPITALS.length,
      updatedAt: SAMPLE_SYNC_STATE.lastSuccessAt,
      degraded: true,
      syncState: {
        retryCount: 0,
        retryAfter: null,
      },
    });

    assert.equal(calls.length, 1, 'handleHealth must read only hira:sync-state:v1');
    assert.equal(calls[0].key, KV_SYNC_STATE_KEY);
    assert.equal(
      calls.some((call) => call.key === KV_CACHE_KEY),
      false,
      'regression: handleHealth must not read hira:dermatologists:v1 when syncState.cachedCount is present'
    );
  });

  it('falls back to readCachedDermatologists in /api/health when syncState lacks cachedCount or is missing', async (t) => {
    t.mock.method(console, 'log', () => {});

    // Case 1: legacy syncState without cachedCount
    {
      const legacySyncState = {
        lastSuccessAt: '2026-12-21T19:17:00.000Z',
        lastAttemptAt: '2026-12-21T19:17:00.000Z',
        retryAfter: null,
        retryCount: 1,
        lastError: null,
      };
      const { kv, calls } = createMockKv({
        [KV_CACHE_KEY]: SAMPLE_PAYLOAD,
        [KV_SYNC_STATE_KEY]: legacySyncState,
      });
      const res = await apiWorker.fetch(new Request('https://example.com/api/health'), {
        SKIN_KV: kv,
        ALLOWED_ORIGINS: '*',
      });
      assert.equal(res.status, 200);
      const body = await res.json();
      assert.deepEqual(body, {
        status: 'ok',
        service: 'real-derm-finder',
        cachedCount: SAMPLE_HOSPITALS.length,
        updatedAt: SAMPLE_PAYLOAD.updatedAt,
        degraded: true,
        syncState: { retryCount: 1, retryAfter: null },
      });
      assert.deepEqual(
        calls.map((c) => c.key),
        [KV_SYNC_STATE_KEY, KV_CACHE_KEY]
      );
    }

    resetIsolateCache();

    // Case 2: syncState absent
    {
      const { kv, calls } = createMockKv({
        [KV_CACHE_KEY]: SAMPLE_PAYLOAD,
      });
      const res = await apiWorker.fetch(new Request('https://example.com/api/health'), {
        SKIN_KV: kv,
        ALLOWED_ORIGINS: '*',
      });
      assert.equal(res.status, 200);
      const body = await res.json();
      assert.deepEqual(body, {
        status: 'ok',
        service: 'real-derm-finder',
        cachedCount: SAMPLE_HOSPITALS.length,
        updatedAt: SAMPLE_PAYLOAD.updatedAt,
        degraded: true,
        syncState: null,
      });
      assert.deepEqual(
        calls.map((c) => c.key),
        [KV_SYNC_STATE_KEY, KV_CACHE_KEY]
      );
    }
  });

  it('serves /api/hospitals from isolate cache on warm calls, keeps xPos/yPos compatibility, and does not mutate cached objects', async (t) => {
    t.mock.method(console, 'log', () => {});
    const { kv, calls } = createMockKv({ [KV_CACHE_KEY]: SAMPLE_PAYLOAD });
    const env = { SKIN_KV: kv, ALLOWED_ORIGINS: '*' };

    const res1 = await apiWorker.fetch(
      new Request('https://example.com/api/hospitals?lat=37.5665&lng=126.978&radius=3000'),
      env
    );
    assert.equal(res1.status, 200);
    assert.equal(res1.headers.get('Cache-Control'), 'public, max-age=3600, stale-while-revalidate=86400');
    const body1 = await res1.json();

    // Second request using legacy xPos/yPos parameters
    const res2 = await apiWorker.fetch(
      new Request('https://example.com/api/hospitals?yPos=37.5665&xPos=126.978&radius=3000'),
      env
    );
    assert.equal(res2.status, 200);
    const body2 = await res2.json();

    assert.equal(calls.length, 1, 'warm /api/hospitals calls must reuse isolate cache');
    assert.deepEqual(body2, body1, 'xPos/yPos must produce identical response to lng/lat');
    assert.equal(body1.source, 'kv');
    assert.equal(body1.count, 2);
    assert.equal(body1.hospitals[0].id, 'hosp-1');
    assert.equal(body1.hospitals[0].distance, 0);
    assert.ok(body1.hospitals[1].distance > 0);

    // Request with all=true verifies cached hospital objects were not mutated with distance
    const resAll = await apiWorker.fetch(
      new Request('https://example.com/api/hospitals?all=true'),
      env
    );
    const bodyAll = await resAll.json();
    assert.equal(calls.length, 1);
    assert.equal('distance' in bodyAll.hospitals[0], false);
    assert.equal('distance' in bodyAll.hospitals[1], false);
  });

  it('returns 503 when KV is empty', async (t) => {
    t.mock.method(console, 'log', () => {});
    const { kv } = createMockKv({});
    const res = await apiWorker.fetch(
      new Request('https://example.com/api/hospitals?lat=37.5665&lng=126.978&radius=3000'),
      { SKIN_KV: kv, ALLOWED_ORIGINS: '*' }
    );
    assert.equal(res.status, 503);
    const body = await res.json();
    assert.equal(body.source, 'unconfigured');
    assert.deepEqual(body.hospitals, []);
  });
});

describe('scripts/sync-hira.mjs syncState metadata', () => {
  it('writes cachedCount: hospitals.length into syncState', async () => {
    const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
    const source = await readFile(path.join(repoRoot, 'scripts/sync-hira.mjs'), 'utf8');
    assert.match(source, /cachedCount:\s*hospitals\.length/);
  });
});
