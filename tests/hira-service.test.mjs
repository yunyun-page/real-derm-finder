import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  buildHospitalRequestUrl,
  fetchNearbyDermatologists,
  isWorkerApiEndpoint,
} from '../apps/web/src/services/hira.ts';

describe('fetchNearbyDermatologists and Worker API query parameters', () => {
  it('sends only lat, lng, and radius for /api/hospitals requests', async (t) => {
    const capturedUrls = [];
    const expectedHospitals = [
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
        distance: 0,
        tel: '02-1111-2222',
        openingHours: '',
        isOpen: true,
        specialties: [],
        treatments: [],
        hasInsuranceClaim: false,
        parking: false,
        stationInfo: '시청역 인근',
      },
    ];

    t.mock.method(globalThis, 'fetch', async (input) => {
      capturedUrls.push(String(input));
      return new Response(
        JSON.stringify({
          source: 'kv',
          updatedAt: '2026-12-22T00:00:00.000Z',
          count: expectedHospitals.length,
          hospitals: expectedHospitals,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    });

    const result = await fetchNearbyDermatologists(37.5665123, 126.9780456, 3000);

    assert.equal(capturedUrls.length, 1);
    const parsed = new URL(capturedUrls[0], 'https://example.com');
    assert.equal(parsed.pathname, '/api/hospitals');
    assert.deepEqual(Array.from(parsed.searchParams.keys()), ['lat', 'lng', 'radius']);
    assert.equal(parsed.searchParams.get('lat'), '37.5665123');
    assert.equal(parsed.searchParams.get('lng'), '126.9780456');
    assert.equal(parsed.searchParams.get('radius'), '3000');

    // Ensure legacy HIRA params are NOT sent to Worker API
    for (const legacyParam of ['xPos', 'yPos', 'yadmNm', 'numOfRows', '_type']) {
      assert.equal(parsed.searchParams.has(legacyParam), false);
    }

    assert.deepEqual(result, {
      hospitals: expectedHospitals,
      updatedAt: '2026-12-22T00:00:00.000Z',
      source: 'kv',
    });
  });

  it('sends only lat, lng, and radius for absolute Worker API URLs', () => {
    const workerUrl = 'https://real-derm-finder.example.workers.dev/api/hospitals';
    assert.equal(isWorkerApiEndpoint(workerUrl), true);

    const requestUrl = buildHospitalRequestUrl(workerUrl, 37.5, 127.0, 5000);
    const parsed = new URL(requestUrl);
    assert.deepEqual(Array.from(parsed.searchParams.keys()), ['lat', 'lng', 'radius']);
  });

  it('preserves legacy HIRA query parameters when a custom external HIRA URL is configured', () => {
    const hiraUrl =
      'https://apis.data.go.kr/B551182/hospInfoServicev2/getHospBasisList?ServiceKey=test';
    assert.equal(isWorkerApiEndpoint(hiraUrl), false);

    const requestUrl = buildHospitalRequestUrl(hiraUrl, 37.5665, 126.978, 3000);
    const parsed = new URL(requestUrl);
    assert.equal(parsed.searchParams.get('ServiceKey'), 'test');
    assert.equal(parsed.searchParams.get('lat'), '37.5665');
    assert.equal(parsed.searchParams.get('lng'), '126.978');
    assert.equal(parsed.searchParams.get('xPos'), '126.978');
    assert.equal(parsed.searchParams.get('yPos'), '37.5665');
    assert.equal(parsed.searchParams.get('radius'), '3000');
    assert.equal(parsed.searchParams.get('yadmNm'), '피부과의원');
    assert.equal(parsed.searchParams.get('numOfRows'), '1000');
    assert.equal(parsed.searchParams.get('_type'), 'json');
  });
});
