import assert from 'node:assert/strict';
import { describe, it, beforeEach } from 'node:test';

// location.ts는 window 전역 없이 동작해야 하므로 localStorage를 테스트용 mock으로 주입합니다.
let localStorageStore: Record<string, string> = {};
const mockLocalStorage = {
  getItem: (k: string) => (k in localStorageStore ? localStorageStore[k] : null),
  setItem: (k: string, v: string) => {
    localStorageStore[k] = v;
  },
  removeItem: (k: string) => {
    delete localStorageStore[k];
  },
};

beforeEach(() => {
  localStorageStore = {};
  (globalThis as any).localStorage = mockLocalStorage;
});

describe('reverseGeocode localStorage cache', () => {
  it('returns cached name without network when cache is fresh', async () => {
    const { reverseGeocode } = await import('../src/utils/location.ts');
    const upstreamCalls: string[] = [];
    const originalFetch = globalThis.fetch;
    (globalThis as any).fetch = async (input: any) => {
      upstreamCalls.push(String(input));
      return new Response(JSON.stringify({ display_name: '서울특별시 중구 태평로1가, 대한민국' }), {
        headers: { 'content-type': 'application/json' },
      });
    };
    try {
      const first = await reverseGeocode(37.5665, 126.978);
      assert.equal(first.includes('태평로1가'), true);
      assert.equal(upstreamCalls.length, 1, 'first call must hit network once');

      const second = await reverseGeocode(37.5665, 126.978);
      assert.equal(second, first);
      assert.equal(upstreamCalls.length, 1, 'fresh cache must skip network');
    } finally {
      (globalThis as any).fetch = originalFetch;
    }
  });

  it('refetches after cache expiry', async () => {
    const { reverseGeocode } = await import('../src/utils/location.ts');
    let calls = 0;
    const originalFetch = globalThis.fetch;
    (globalThis as any).fetch = async () => {
      calls += 1;
      return new Response(JSON.stringify({ display_name: 'expired' }), {
        headers: { 'content-type': 'application/json' },
      });
    };
    try {
      await reverseGeocode(37.4, 126.9);
      assert.equal(calls, 1);
      // 강제 만료: 저장된 ts를 과거로 조작
      const key = Object.keys(localStorageStore).find((k) => k.includes('37.4'));
      assert.ok(key, 'cache key must exist');
      const entry = JSON.parse(localStorageStore[key]);
      entry.ts = Date.now() - 2 * 60 * 60 * 1000;
      localStorageStore[key] = JSON.stringify(entry);
      await reverseGeocode(37.4, 126.9);
      assert.equal(calls, 2, 'expired cache must refetch');
    } finally {
      (globalThis as any).fetch = originalFetch;
    }
  });
});

describe('reverseGeocode in-flight dedupe', () => {
  it('shares a single network request for concurrent identical coordinates', async () => {
    const { reverseGeocode } = await import('../src/utils/location.ts');
    let calls = 0;
    const originalFetch = globalThis.fetch;
    (globalThis as any).fetch = async () => {
      calls += 1;
      return new Response(JSON.stringify({ display_name: 'dedupe' }), {
        headers: { 'content-type': 'application/json' },
      });
    };
    try {
      const p1 = reverseGeocode(37.51, 127.01);
      const p2 = reverseGeocode(37.51, 127.01);
      assert.equal(calls, 1, 'concurrent identical calls must share one upstream request');
      const [r1, r2] = await Promise.all([p1, p2]);
      assert.equal(r1, r2);
      assert.equal(calls, 1, 'shared request must not trigger a second upstream call');
    } finally {
      (globalThis as any).fetch = originalFetch;
    }
  });
});

describe('reverseGeocode proxy base url', () => {
  it('falls back to same-origin /api/reverse when VITE_GEOCODER_BASE_URL is unset', async () => {
    const { reverseGeocode } = await import('../src/utils/location.ts');
    let captured = '';
    const originalFetch = globalThis.fetch;
    (globalThis as any).fetch = async (input: any) => {
      captured = String(input);
      return new Response(JSON.stringify({ display_name: 'base' }), {
        headers: { 'content-type': 'application/json' },
      });
    };
    try {
      await reverseGeocode(37.56, 126.97);
      assert.equal(captured.startsWith('/api/reverse?'), true, 'default base must be /api/reverse');
      assert.equal(captured.includes('lat=37.56'), true);
      assert.equal(captured.includes('lon=126.97'), true);
    } finally {
      (globalThis as any).fetch = originalFetch;
    }
  });
});
