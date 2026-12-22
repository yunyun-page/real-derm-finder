import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getCorsHeaders, handlePreflight, jsonWithCors } from './cors.ts';

const ALLOWLIST = 'https://derm.yunyun.page, http://localhost:5173';
const UNTRUSTED_ORIGIN = 'https://untrusted.example';

function makeRequest(origin?: string, method = 'GET'): Request {
  const headers = new Headers();
  if (origin !== undefined) {
    headers.set('Origin', origin);
  }
  return new Request('https://derm.yunyun.page/api/health', { method, headers });
}

describe('getCorsHeaders', () => {
  it('omits Access-Control-Allow-Origin when ALLOWED_ORIGINS is undefined', () => {
    const headers = getCorsHeaders(makeRequest(UNTRUSTED_ORIGIN), undefined);

    assert.equal(headers['Access-Control-Allow-Origin'], undefined);
    assert.equal(headers['Access-Control-Allow-Methods'], 'GET, OPTIONS');
    assert.equal(headers['Access-Control-Allow-Headers'], 'Accept, Content-Type');
    assert.equal(headers['Access-Control-Max-Age'], '86400');
    assert.equal(headers.Vary, 'Origin');
    assert.equal(headers['Access-Control-Allow-Credentials'], undefined);
  });

  it('omits Access-Control-Allow-Origin when ALLOWED_ORIGINS is empty or comma/whitespace-only', () => {
    for (const blankValue of ['', '   ', ' , ', ',, ,  ']) {
      const headers = getCorsHeaders(makeRequest(UNTRUSTED_ORIGIN), blankValue);

      assert.equal(headers['Access-Control-Allow-Origin'], undefined);
      assert.equal(headers['Access-Control-Allow-Methods'], 'GET, OPTIONS');
      assert.equal(headers['Access-Control-Allow-Headers'], 'Accept, Content-Type');
      assert.equal(headers.Vary, 'Origin');
    }
  });

  it('omits Access-Control-Allow-Origin for a disallowed Origin instead of falling back to list[0]', () => {
    const headers = getCorsHeaders(makeRequest(UNTRUSTED_ORIGIN), ALLOWLIST);

    assert.equal(headers['Access-Control-Allow-Origin'], undefined);
    assert.equal(headers['Access-Control-Allow-Methods'], 'GET, OPTIONS');
    assert.equal(headers['Access-Control-Allow-Headers'], 'Accept, Content-Type');
    assert.equal(headers.Vary, 'Origin');
  });

  it('returns matching Access-Control-Allow-Origin and Vary: Origin for an allowlisted Origin', () => {
    const prodHeaders = getCorsHeaders(makeRequest('https://derm.yunyun.page'), ALLOWLIST);
    assert.equal(prodHeaders['Access-Control-Allow-Origin'], 'https://derm.yunyun.page');
    assert.equal(prodHeaders['Access-Control-Allow-Methods'], 'GET, OPTIONS');
    assert.equal(prodHeaders['Access-Control-Allow-Headers'], 'Accept, Content-Type');
    assert.equal(prodHeaders.Vary, 'Origin');

    const localHeaders = getCorsHeaders(makeRequest('http://localhost:5173'), ALLOWLIST);
    assert.equal(localHeaders['Access-Control-Allow-Origin'], 'http://localhost:5173');
    assert.equal(localHeaders.Vary, 'Origin');
  });

  it('returns Access-Control-Allow-Origin: * only when wildcard is explicitly configured', () => {
    const headers = getCorsHeaders(makeRequest(UNTRUSTED_ORIGIN), '*');
    assert.equal(headers['Access-Control-Allow-Origin'], '*');
    assert.equal(headers.Vary, 'Origin');
  });

  it('omits Access-Control-Allow-Origin when the Origin header is missing (same-origin request)', () => {
    const withAllowlist = getCorsHeaders(makeRequest(undefined), ALLOWLIST);
    assert.equal(withAllowlist['Access-Control-Allow-Origin'], undefined);
    assert.equal(withAllowlist.Vary, 'Origin');

    const withoutAllowlist = getCorsHeaders(makeRequest(undefined), undefined);
    assert.equal(withoutAllowlist['Access-Control-Allow-Origin'], undefined);
    assert.equal(withoutAllowlist.Vary, 'Origin');
  });
});

describe('handlePreflight', () => {
  it('returns 204 without Access-Control-Allow-Origin for untrusted origins or unset allowlist', () => {
    const request = new Request('https://derm.yunyun.page/api/hospitals', {
      method: 'OPTIONS',
      headers: {
        Origin: UNTRUSTED_ORIGIN,
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'Authorization',
      },
    });

    for (const allowedOrigins of [undefined, ' , ', ALLOWLIST]) {
      const response = handlePreflight(request, allowedOrigins);
      assert.equal(response.status, 204);
      assert.equal(response.headers.get('Access-Control-Allow-Origin'), null);
      assert.equal(response.headers.get('Access-Control-Allow-Methods'), 'GET, OPTIONS');
      assert.equal(response.headers.get('Access-Control-Allow-Headers'), 'Accept, Content-Type');
      assert.equal(response.headers.get('Access-Control-Allow-Credentials'), null);
      assert.equal(response.headers.get('Vary'), 'Origin');
    }
  });

  it('returns 204 with matching Access-Control-Allow-Origin for allowlisted origins', () => {
    const response = handlePreflight(makeRequest('http://localhost:5173', 'OPTIONS'), ALLOWLIST);

    assert.equal(response.status, 204);
    assert.equal(response.headers.get('Access-Control-Allow-Origin'), 'http://localhost:5173');
    assert.equal(response.headers.get('Access-Control-Allow-Methods'), 'GET, OPTIONS');
    assert.equal(response.headers.get('Access-Control-Allow-Headers'), 'Accept, Content-Type');
    assert.equal(response.headers.get('Vary'), 'Origin');
  });
});

describe('jsonWithCors', () => {
  it('omits Access-Control-Allow-Origin for untrusted origins and preserves JSON response', async () => {
    const response = jsonWithCors(
      { status: 'ok' },
      { status: 200, headers: { 'Cache-Control': 'public, max-age=300' } },
      makeRequest(UNTRUSTED_ORIGIN),
      ALLOWLIST
    );

    assert.equal(response.status, 200);
    assert.equal(response.headers.get('Content-Type'), 'application/json; charset=utf-8');
    assert.equal(response.headers.get('Cache-Control'), 'public, max-age=300');
    assert.equal(response.headers.get('Access-Control-Allow-Origin'), null);
    assert.equal(response.headers.get('Access-Control-Allow-Methods'), 'GET, OPTIONS');
    assert.equal(response.headers.get('Access-Control-Allow-Headers'), 'Accept, Content-Type');
    assert.equal(response.headers.get('Vary'), 'Origin');
    assert.deepEqual(await response.json(), { status: 'ok' });
  });

  it('sets Access-Control-Allow-Origin for allowlisted origins and omits it when Origin is missing', async () => {
    const allowedResp = jsonWithCors(
      { status: 'ok' },
      { status: 200 },
      makeRequest('https://derm.yunyun.page'),
      ALLOWLIST
    );
    assert.equal(
      allowedResp.headers.get('Access-Control-Allow-Origin'),
      'https://derm.yunyun.page'
    );
    assert.equal(allowedResp.headers.get('Vary'), 'Origin');

    const sameOriginResp = jsonWithCors(
      { status: 'ok' },
      { status: 200 },
      makeRequest(undefined),
      ALLOWLIST
    );
    assert.equal(sameOriginResp.headers.get('Access-Control-Allow-Origin'), null);
    assert.equal(sameOriginResp.headers.get('Vary'), 'Origin');
    assert.deepEqual(await sameOriginResp.json(), { status: 'ok' });
  });
});
