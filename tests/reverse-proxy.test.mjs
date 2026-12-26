import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { handleReverseGeocode, GEOCODER_USER_AGENT } from '../apps/web/worker/api/reverse.ts';

describe('reverse geocoding proxy handler', () => {
  it('forwards allowlisted params and sets User-Agent upstream', async () => {
    let capturedUrl = '';
    let capturedHeaders = {};
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async (input, init) => {
      capturedUrl = typeof input === 'string' ? input : String(input);
      capturedHeaders = (init && init.headers) || {};
      return new Response(JSON.stringify({ display_name: 'Seoul' }), {
        headers: { 'content-type': 'application/json' },
      });
    };
    try {
      const req = new Request(
        'https://example.com/api/reverse?format=json&lat=37.5665&lon=126.978&zoom=14&accept-language=ko',
        { headers: { Origin: 'https://app.example.com' } }
      );
      const res = await handleReverseGeocode(req, { ALLOWED_ORIGINS: 'https://app.example.com' });
      assert.equal(res.status, 200);
      assert.equal(res.headers.get('Access-Control-Allow-Origin'), 'https://app.example.com');
      assert.equal(capturedUrl.includes('/reverse?'), true);
      assert.equal(capturedUrl.includes('lat=37.5665'), true);
      assert.equal(capturedUrl.includes('lon=126.978'), true);
      assert.equal(capturedHeaders['User-Agent'], GEOCODER_USER_AGENT);
      assert.equal(capturedHeaders['Accept-Language'], 'ko-KR,ko;q=0.9');
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('serves cached upstream response without a second upstream call', async () => {
    let upstreamCalls = 0;
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () => {
      upstreamCalls += 1;
      return new Response(JSON.stringify({ display_name: 'cached' }), {
        headers: { 'content-type': 'application/json' },
      });
    };
    try {
      const mk = () =>
        new Request('https://example.com/api/reverse?format=json&lat=10.0&lon=20.0&zoom=14', {
          headers: { Origin: 'https://app.example.com' },
        });
      const first = await handleReverseGeocode(mk(), { ALLOWED_ORIGINS: '*' });
      assert.equal(first.status, 200);
      assert.equal(upstreamCalls, 1);
      const second = await handleReverseGeocode(mk(), { ALLOWED_ORIGINS: '*' });
      assert.equal(second.status, 200);
      assert.equal(upstreamCalls, 1, 'warm cache must skip upstream');
      const body = await second.json();
      assert.equal(body.display_name, 'cached');
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('deduplicates concurrent identical requests to one upstream call', async () => {
    let upstreamCalls = 0;
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () => {
      upstreamCalls += 1;
      return new Response(JSON.stringify({ display_name: 'dedupe' }), {
        headers: { 'content-type': 'application/json' },
      });
    };
    try {
      const mk = () =>
        new Request('https://example.com/api/reverse?format=json&lat=30.0&lon=40.0&zoom=14', {
          headers: { Origin: 'https://app.example.com' },
        });
      const p1 = handleReverseGeocode(mk(), { ALLOWED_ORIGINS: '*' });
      const p2 = handleReverseGeocode(mk(), { ALLOWED_ORIGINS: '*' });
      assert.equal(upstreamCalls, 1, 'concurrent identical proxy requests share one upstream call');
      const [r1, r2] = await Promise.all([p1, p2]);
      assert.equal(r1.status, 200);
      assert.equal(r2.status, 200);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('rejects invalid params with 400 and drops non-allowlisted params', async () => {
    let upstreamCalls = 0;
    let capturedUrl = '';
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async (input) => {
      upstreamCalls += 1;
      capturedUrl = typeof input === 'string' ? input : String(input);
      return new Response(JSON.stringify({ ok: true }), {
        headers: { 'content-type': 'application/json' },
      });
    };
    try {
      const bad = new Request('https://example.com/api/reverse?lat=abc&lon=1', {
        headers: { Origin: 'https://app.example.com' },
      });
      const res = await handleReverseGeocode(bad, { ALLOWED_ORIGINS: '*' });
      assert.equal(res.status, 400);
      assert.equal(upstreamCalls, 0, 'invalid params must not reach upstream');

      const unknown = new Request('https://example.com/api/reverse?lat=1&lon=2&admin=delete-all', {
        headers: { Origin: 'https://app.example.com' },
      });
      const res2 = await handleReverseGeocode(unknown, { ALLOWED_ORIGINS: '*' });
      assert.equal(res2.status, 200);
      assert.equal(upstreamCalls, 1);
      assert.equal(capturedUrl.includes('admin='), false, 'non-allowlisted params must be dropped');
      assert.equal(capturedUrl.includes('lat=1'), true);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('returns 502 when upstream fails and uses NOMINATIM_BASE_URL', async () => {
    let capturedUrl = '';
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async (input) => {
      capturedUrl = typeof input === 'string' ? input : String(input);
      return new Response('gateway error', { status: 503 });
    };
    try {
      const req = new Request('https://example.com/api/reverse?lat=5&lon=6&zoom=14', {
        headers: { Origin: 'https://app.example.com' },
      });
      const res = await handleReverseGeocode(req, {
        ALLOWED_ORIGINS: '*',
        NOMINATIM_BASE_URL: 'https://alt.geocoder.example',
      });
      assert.equal(res.status, 502);
      const body = await res.json();
      assert.equal(body.error, 'geocoder_unavailable');
      assert.equal(capturedUrl.includes('alt.geocoder.example'), true);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
