import assert from 'node:assert/strict';
import { after, before, describe, it, mock } from 'node:test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(__dirname, '..');

const SAMPLE_HOSPITAL = {
  id: 'hosp-1',
  name: '강남 테스트 피부과의원',
  address: '서울특별시 강남구 테헤란로 123',
  addressDetail: '',
  stationInfo: '강남역',
  tel: '02-1234-5678',
  lat: 37.4979,
  lng: 127.0276,
  specialistCount: 2,
};

function createJsonResponse(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  };
}

describe('fetchNearbyDermatologists AbortSignal & fallback behavior', () => {
  let viteServer;
  let hiraModule;
  let geoModule;
  const originalFetch = globalThis.fetch;
  const originalWarn = console.warn;

  before(async () => {
    console.warn = () => {};
    viteServer = await createServer({
      root: webRoot,
      configFile: false,
      logLevel: 'silent',
      server: { middlewareMode: true },
      appType: 'custom',
      optimizeDeps: { noDiscovery: true },
    });
    hiraModule = await viteServer.ssrLoadModule('/src/services/hira.ts');
    geoModule = await viteServer.ssrLoadModule('/src/utils/location.ts');
  });

  after(async () => {
    globalThis.fetch = originalFetch;
    console.warn = originalWarn;
    mock.timers.reset();
    if (viteServer) {
      await viteServer.close();
    }
  });

  it('rejects immediately with AbortError when external signal is already aborted without calling fetch or fallback', async () => {
    let fetchCalls = 0;
    globalThis.fetch = async () => {
      fetchCalls += 1;
      return createJsonResponse({ hospitals: [SAMPLE_HOSPITAL], source: 'kv', updatedAt: null });
    };

    const controller = new AbortController();
    controller.abort();

    await assert.rejects(
      () => hiraModule.fetchNearbyDermatologists(37.4979, 127.0276, 3000, controller.signal),
      (err) => hiraModule.isAbortError(err) && err.name === 'AbortError'
    );
    assert.equal(fetchCalls, 0);
  });

  it('propagates external abort to fetch, rejects with AbortError without fallback, and cleans up abort listener', async () => {
    let fallbackCalls = 0;
    let innerSignalAborted = false;

    globalThis.fetch = (url, init) => {
      if (String(url).includes('fallbackHospitals.json')) {
        fallbackCalls += 1;
        return Promise.resolve(createJsonResponse([SAMPLE_HOSPITAL]));
      }
      return new Promise((_, reject) => {
        init?.signal?.addEventListener('abort', () => {
          innerSignalAborted = true;
          reject(new DOMException('The operation was aborted.', 'AbortError'));
        });
      });
    };

    const controller = new AbortController();
    let activeListeners = 0;
    const origAdd = controller.signal.addEventListener.bind(controller.signal);
    const origRemove = controller.signal.removeEventListener.bind(controller.signal);
    controller.signal.addEventListener = (...args) => {
      if (args[0] === 'abort') activeListeners += 1;
      return origAdd(...args);
    };
    controller.signal.removeEventListener = (...args) => {
      if (args[0] === 'abort') activeListeners -= 1;
      return origRemove(...args);
    };

    const pending = hiraModule.fetchNearbyDermatologists(
      37.4979,
      127.0276,
      5000,
      controller.signal
    );
    controller.abort();

    await assert.rejects(
      () => pending,
      (err) => hiraModule.isAbortError(err) && err.name === 'AbortError'
    );
    assert.equal(innerSignalAborted, true);
    assert.equal(fallbackCalls, 0);
    assert.equal(activeListeners, 0);
  });

  it('preserves fallback result on internal 4,000 ms timeout', async () => {
    mock.timers.enable({ apis: ['setTimeout'] });
    try {
      let fallbackRequested = false;
      globalThis.fetch = (url, init) => {
        if (String(url).includes('fallbackHospitals.json')) {
          fallbackRequested = true;
          return Promise.resolve(createJsonResponse([SAMPLE_HOSPITAL]));
        }
        return new Promise((_, reject) => {
          init?.signal?.addEventListener('abort', () => {
            reject(new DOMException('The operation was aborted.', 'AbortError'));
          });
        });
      };

      const pending = hiraModule.fetchNearbyDermatologists(37.4979, 127.0276, 3000);
      mock.timers.tick(4000);
      const result = await pending;

      assert.equal(result.source, 'fallback');
      assert.equal(result.updatedAt, null);
      assert.ok(result.hospitals.length >= 1);
      assert.equal(fallbackRequested, true);
    } finally {
      mock.timers.reset();
    }
  });

  it('preserves fallback result on HTTP 500 server response', async () => {
    globalThis.fetch = async (url) => {
      if (String(url).includes('fallbackHospitals.json')) {
        return createJsonResponse([SAMPLE_HOSPITAL]);
      }
      return createJsonResponse({ error: 'Internal Server Error' }, 500);
    };

    const result = await hiraModule.fetchNearbyDermatologists(37.4979, 127.0276, 3000);
    assert.equal(result.source, 'fallback');
    assert.ok(result.hospitals.length >= 1);
  });

  it('preserves existing behavior when optional AbortSignal is omitted', async () => {
    globalThis.fetch = async () =>
      createJsonResponse({
        hospitals: [SAMPLE_HOSPITAL],
        source: 'kv',
        updatedAt: '2026-12-22T00:00:00.000Z',
      });

    const result = await hiraModule.fetchNearbyDermatologists(37.4979, 127.0276, 3000);
    assert.equal(result.source, 'kv');
    assert.equal(result.updatedAt, '2026-12-22T00:00:00.000Z');
    assert.equal(result.hospitals.length, 1);
    assert.equal(result.hospitals[0].id, SAMPLE_HOSPITAL.id);
  });

  it('resolves identical region cache keys for refinement sequences and coordinate aliases', () => {
    const sequences = [
      ['강남', '강남구', '강남 피부', '강남 피부과'],
      ['서초', '서초구', '서초구 피부과'],
      ['분당', '분당 서현', '분당 서현 피부과'],
    ];

    for (const seq of sequences) {
      const keys = new Set(
        seq.map((query) => {
          const matched = geoModule.getRegionCoords(query);
          assert.ok(matched, `Expected region match for "${query}"`);
          return `${matched.lat},${matched.lng},10000`;
        })
      );
      assert.equal(keys.size, 1, `Expected 1 unique region key for ${seq.join(', ')}`);
    }
  });
});
