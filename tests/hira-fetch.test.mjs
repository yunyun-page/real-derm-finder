import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  ConfigError,
  encodeServiceKey,
  fetchAllHiraDermatologists,
  fetchHiraJson,
  isTransientHiraError,
} from '../scripts/lib/hira-fetch.mjs';

describe('hira-fetch common module', () => {
  it('maps HTTP 401/403 to ConfigError and other statuses to Error', async () => {
    const fakeFetch = async () => new Response('nope', { status: 401 });
    globalThis.fetch = fakeFetch;
    await assert.rejects(() => fetchHiraJson('https://example.com/api', 1000), ConfigError);
    globalThis.fetch = async () => new Response('nope', { status: 500 });
    await assert.rejects(() => fetchHiraJson('https://example.com/api', 1000), Error);
  });

  it('throws ConfigError for gateway codes 20/30/31 and Error otherwise', async () => {
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ OpenAPI_ServiceResponse: { cmmMsgHeader: { returnReasonCode: '20', errMsg: 'auth' } } }), { status: 200 });
    await assert.rejects(() => fetchHiraJson('https://example.com/api', 1000), ConfigError);
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ OpenAPI_ServiceResponse: { cmmMsgHeader: { returnReasonCode: '99', errMsg: 'x' } } }), { status: 200 });
    await assert.rejects(() => fetchHiraJson('https://example.com/api', 1000), (err) => err instanceof Error && !(err instanceof ConfigError));
  });

  it('throws Error for non-00 resultCode', async () => {
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ response: { header: { resultCode: '99', resultMsg: 'fail' } } }), { status: 200 });
    await assert.rejects(() => fetchHiraJson('https://example.com/api', 1000), /HIRA API error 99/);
  });

  it('classifies transient errors', () => {
    assert.equal(isTransientHiraError(new ConfigError('cfg')), false);
    assert.equal(isTransientHiraError(new Error('HIRA HTTP 503')), true);
    assert.equal(isTransientHiraError(new Error('HIRA API error 99')), true);
    assert.equal(isTransientHiraError(new Error('HIRA HTTP 404')), false);
    assert.equal(isTransientHiraError(Object.assign(new Error('x'), { name: 'AbortError' })), true);
  });

  it('encodes service keys without double-encoding percent', () => {
    assert.equal(encodeServiceKey('  abc%20def '), 'abc%20def');
    assert.equal(encodeServiceKey('abc def'), encodeURIComponent('abc def'));
  });

  it('fetches pages and dedupes by hospital id', async () => {
    const seenUrls = [];
    globalThis.fetch = async (url) => {
      seenUrls.push(String(url));
      const pageNo = Number(new URL(String(url)).searchParams.get('pageNo'));
      const item = (i) => ({ yadmNm: '피부과의원', ykiho: `hosp-${pageNo}-${i}` });
      const items = pageNo === 1 ? [item(1), item(1), item(2)] : [item(1)];
      return new Response(
        JSON.stringify({
          response: {
            header: { resultCode: '00' },
            body: { totalCount: 1000, items: { item: items } },
          },
        }),
        { status: 200 }
      );
    };
    const hospitals = await fetchAllHiraDermatologists('https://example.com/api', 'key', { logRetry: false });
    assert.equal(hospitals.length, 2);
    assert.ok(seenUrls.length >= 1);
    assert.ok(String(seenUrls[0]).includes('ServiceKey='));
  });
});
