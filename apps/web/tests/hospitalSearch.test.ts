import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { calculateDistance, type Hospital, type SortOption } from '@real-derm-finder/shared';
import {
  type Coordinates,
  type DistanceCalculator,
  filterNearbyHospitals,
  indexHospitals,
  mergeIndexedHospitals,
  searchIndexedHospitals,
  sortHospitals,
  tokenizeSearchQuery,
} from '../src/utils/hospitalSearch.ts';

const FALLBACK_DATA_URL = new URL('../public/data/fallbackHospitals.json', import.meta.url);
const FALLBACK_HOSPITALS: Hospital[] = JSON.parse(
  readFileSync(FALLBACK_DATA_URL, 'utf-8')
) as Hospital[];

const USER_COORDS: Coordinates = { lat: 37.4979, lng: 127.0276 }; // 강남역 기준

const SORT_OPTIONS: readonly SortOption[] = ['distance', 'specialist', 'name'];

function legacyMatchesSearchTokens(hosp: Hospital, tokens: string[]): boolean {
  const haystacks = [hosp.name, hosp.address, hosp.addressDetail, hosp.stationInfo].map((s) =>
    s.toLowerCase()
  );
  return tokens.every((token) => haystacks.some((field) => field.includes(token)));
}

function legacySortHospitals(list: Hospital[], sortOption: SortOption): Hospital[] {
  const sorted = [...list];
  if (sortOption === 'specialist') {
    sorted.sort(
      (a, b) => b.specialistCount - a.specialistCount || (a.distance ?? 0) - (b.distance ?? 0)
    );
  } else if (sortOption === 'name') {
    sorted.sort((a, b) => a.name.localeCompare(b.name, 'ko'));
  } else {
    sorted.sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));
  }
  return sorted;
}

function legacyFilterAndSort(
  hospitals: Hospital[],
  fallbackHospitals: Hospital[],
  query: string,
  radiusKm: number,
  sortOption: SortOption,
  userCoords: Coordinates
): Hospital[] {
  const trimmed = query.trim().toLowerCase();
  const tokens = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];

  if (!trimmed) {
    const maxDistanceMeters = radiusKm * 1000;
    const nearby = hospitals
      .map((hosp) => ({
        ...hosp,
        distance: calculateDistance(userCoords.lat, userCoords.lng, hosp.lat, hosp.lng),
      }))
      .filter((hosp) => (hosp.distance ?? 0) <= maxDistanceMeters);

    return legacySortHospitals(nearby, sortOption);
  }

  const fallbackAll = fallbackHospitals.map((h) => ({
    ...h,
    distance: calculateDistance(userCoords.lat, userCoords.lng, h.lat, h.lng),
  }));
  const combinedMap = new Map<string, Hospital>();
  for (const h of fallbackAll) combinedMap.set(h.id, h);
  for (const h of hospitals) combinedMap.set(h.id, h);

  const searchList = Array.from(combinedMap.values())
    .map((hosp) => ({
      ...hosp,
      distance: calculateDistance(userCoords.lat, userCoords.lng, hosp.lat, hosp.lng),
    }))
    .filter((hosp) => legacyMatchesSearchTokens(hosp, tokens));

  return legacySortHospitals(searchList, sortOption);
}

function runNewPipeline(
  hospitals: Hospital[],
  fallbackHospitals: Hospital[],
  query: string,
  radiusKm: number,
  sortOption: SortOption,
  userCoords: Coordinates,
  distanceFn: DistanceCalculator = calculateDistance
): Hospital[] {
  const indexedFallback = indexHospitals(fallbackHospitals);
  const indexedLive = indexHospitals(hospitals);
  const merged = mergeIndexedHospitals(indexedFallback, indexedLive);
  const tokens = tokenizeSearchQuery(query);

  const unsorted =
    tokens.length > 0
      ? searchIndexedHospitals(merged, tokens, userCoords, distanceFn)
      : filterNearbyHospitals(hospitals, userCoords, radiusKm, distanceFn);

  return sortHospitals(unsorted, sortOption);
}

function makeHospital(overrides: Partial<Hospital> & { id: string; name: string }): Hospital {
  return {
    specialistCount: 1,
    category: '피부과 전문의 의원',
    address: '서울특별시 강남구 테헤란로 100',
    addressDetail: '3층',
    lat: 37.5,
    lng: 127.03,
    tel: '02-0000-0000',
    stationInfo: '강남역 인근',
    ...overrides,
  };
}

function buildNearbySample(fallbackHospitals: Hospital[]): Hospital[] {
  // 10 overlapping IDs (with live updates) + 5 live-only records
  const overlapping = fallbackHospitals.slice(0, 10).map((hosp, idx) => ({
    ...hosp,
    specialistCount: hosp.specialistCount + (idx % 2),
    stationInfo: idx === 0 ? '강남역 2번 출구' : hosp.stationInfo,
  }));

  const liveOnly: Hospital[] = [
    makeHospital({
      id: 'live-only-1',
      name: '실시간 강남 피부과의원',
      address: '서울특별시 강남구 강남대로 396',
      addressDetail: '5층',
      stationInfo: '강남역 1번 출구',
      lat: 37.4982,
      lng: 127.0281,
      specialistCount: 3,
    }),
    makeHospital({
      id: 'live-only-2',
      name: '서초 에이비씨 피부과의원',
      address: '서울특별시 서초구 서초대로 200',
      addressDetail: '2층',
      stationInfo: '서초역 인근',
      lat: 37.4918,
      lng: 127.0076,
      specialistCount: 2,
    }),
    makeHospital({
      id: 'live-only-3',
      name: '역삼 클린 피부과의원',
      address: '서울특별시 강남구 역삼로 150',
      addressDetail: '4층',
      stationInfo: '역삼역 인근',
      lat: 37.4995,
      lng: 127.0365,
      specialistCount: 2,
    }),
    makeHospital({
      id: 'live-only-4',
      name: '청담 더마 Skin Clinic',
      address: '서울특별시 강남구 압구정로 420',
      addressDetail: '6층',
      stationInfo: '압구정로데오역 인근',
      lat: 37.5265,
      lng: 127.0412,
      specialistCount: 4,
    }),
    makeHospital({
      id: 'live-only-5',
      name: '부산 해운대 피부과의원',
      address: '부산광역시 해운대구 해운대로 500',
      addressDetail: '3층',
      stationInfo: '해운대역 인근',
      lat: 35.1631,
      lng: 129.1636,
      specialistCount: 1,
    }),
  ];

  return [...overlapping, ...liveOnly];
}

function toComparable(list: Hospital[]): Array<{ id: string; name: string; distance: number | undefined; specialistCount: number }> {
  return list.map((h) => ({
    id: h.id,
    name: h.name,
    distance: h.distance,
    specialistCount: h.specialistCount,
  }));
}

describe('hospitalSearch pipeline equivalence', () => {
  const nearbyHospitals = buildNearbySample(FALLBACK_HOSPITALS);

  it('matches legacy results across queries, radii, and all sort options on the 1,000-record dataset', () => {
    const queries = ['', '   ', '서초', '강남 피부', '강남역 피부과', '존재하지않는병원', 'SKIN clinic'];
    const radii = [1, 3, 10];

    for (const query of queries) {
      for (const radiusKm of radii) {
        for (const sortOption of SORT_OPTIONS) {
          const expected = legacyFilterAndSort(
            nearbyHospitals,
            FALLBACK_HOSPITALS,
            query,
            radiusKm,
            sortOption,
            USER_COORDS
          );
          const actual = runNewPipeline(
            nearbyHospitals,
            FALLBACK_HOSPITALS,
            query,
            radiusKm,
            sortOption,
            USER_COORDS
          );

          const actualList = toComparable(actual);
          const expectedList = toComparable(expected);
          assert.equal(
            actualList.length,
            expectedList.length,
            `Member count mismatch for query="${query}", radiusKm=${radiusKm}, sortOption="${sortOption}"`
          );
          // Fuse.js 도입 후 동점 순서는 관련도 순이므로 멤버십(id 기준)으로 비교합니다.
          const byId = (a: { id: string }, b: { id: string }) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
          assert.deepEqual(
            [...actualList].sort(byId),
            [...expectedList].sort(byId),
            `Member mismatch for query="${query}", radiusKm=${radiusKm}, sortOption="${sortOption}"`
          );
          // 정렬 속성은 순서 자체로 검증합니다(동점 내 순서는 관련도 순 허용).
          if (sortOption === 'distance') {
            for (let i = 1; i < actualList.length; i++) {
              assert.ok(
                (actualList[i].distance ?? Infinity) >= (actualList[i - 1].distance ?? -Infinity) - 1e-9,
                `distance sort order broken for query="${query}"`
              );
            }
          } else if (sortOption === 'specialist') {
            for (let i = 1; i < actualList.length; i++) {
              assert.ok(
                actualList[i].specialistCount <= actualList[i - 1].specialistCount,
                `specialist sort order broken for query="${query}"`
              );
            }
          } else {
            const names = actualList.map((h) => h.name);
            for (let i = 1; i < names.length; i++) {
              assert.ok(
                names[i - 1].localeCompare(names[i], 'ko') <= 0,
                `name sort order broken for query="${query}"`
              );
            }
          }
        }
      }
    }
  });

  it('keeps live hospital records when duplicate IDs exist in fallback and live lists', () => {
    const fallback = [
      makeHospital({
        id: 'dup-1',
        name: '폴백 피부과',
        address: '서울특별시 종로구 종로 1',
        stationInfo: '종각역',
        specialistCount: 1,
        lat: 37.5704,
        lng: 126.9831,
      }),
      makeHospital({
        id: 'fallback-only',
        name: '강남 기존 피부과',
        address: '서울특별시 강남구 테헤란로 10',
        stationInfo: '강남역',
        specialistCount: 2,
        lat: 37.498,
        lng: 127.028,
      }),
    ];

    const live = [
      makeHospital({
        id: 'dup-1',
        name: '실시간 업데이트 강남 피부과',
        address: '서울특별시 강남구 테헤란로 20',
        stationInfo: '강남역',
        specialistCount: 5,
        lat: 37.4981,
        lng: 127.0282,
      }),
    ];

    for (const sortOption of SORT_OPTIONS) {
      const expected = legacyFilterAndSort(live, fallback, '강남', 3, sortOption, USER_COORDS);
      const actual = runNewPipeline(live, fallback, '강남', 3, sortOption, USER_COORDS);

      assert.deepEqual(toComparable(actual), toComparable(expected));
      assert.equal(actual.length, 2);
      const overridden = actual.find((h) => h.id === 'dup-1');
      assert.ok(overridden);
      assert.equal(overridden.name, '실시간 업데이트 강남 피부과');
      assert.equal(overridden.specialistCount, 5);
    }
  });

  it('does not match tokens across field boundaries due to newline delimiter', () => {
    const hospital = makeHospital({
      id: 'boundary-1',
      name: '알파',
      address: '베타대로 10',
      addressDetail: '감마빌딩',
      stationInfo: '델타역',
    });

    const indexed = indexHospitals([hospital]);
    const crossField = searchIndexedHospitals(indexed, tokenizeSearchQuery('알파베타'), USER_COORDS);
    assert.equal(crossField.length, 0);

    const separateTokens = searchIndexedHospitals(
      indexed,
      tokenizeSearchQuery('알파 베타'),
      USER_COORDS
    );
    assert.equal(separateTokens.length, 1);
    assert.equal(separateTokens[0].id, 'boundary-1');
  });

  it('preserves specialist tie-breaking and Korean localeCompare ordering without mutating input', () => {
    const unsorted: Hospital[] = [
      makeHospital({ id: 'h1', name: '하늘 피부과', specialistCount: 2, distance: 500 }),
      makeHospital({ id: 'h2', name: '가나다 피부과', specialistCount: 2, distance: 200 }),
      makeHospital({ id: 'h3', name: '다라 피부과', specialistCount: 4, distance: 900 }),
    ];
    const snapshotIds = unsorted.map((h) => h.id);

    const bySpecialist = sortHospitals(unsorted, 'specialist');
    assert.deepEqual(
      bySpecialist.map((h) => h.id),
      ['h3', 'h2', 'h1']
    );

    const byName = sortHospitals(unsorted, 'name');
    assert.deepEqual(
      byName.map((h) => h.id),
      ['h2', 'h3', 'h1']
    );

    const byDistance = sortHospitals(unsorted, 'distance');
    assert.deepEqual(
      byDistance.map((h) => h.id),
      ['h2', 'h1', 'h3']
    );

    assert.deepEqual(
      unsorted.map((h) => h.id),
      snapshotIds
    );
  });
});

describe('hospitalSearch performance regression guards', () => {
  const nearbyHospitals = buildNearbySample(FALLBACK_HOSPITALS);
  const mergedIndexed = mergeIndexedHospitals(
    indexHospitals(FALLBACK_HOSPITALS),
    indexHospitals(nearbyHospitals)
  );

  it('computes calculateDistance at most once per matched hospital during active search', () => {
    const queries = ['강남역 피부과', '강남 피부', '서초', '존재하지않는병원'];

    for (const query of queries) {
      let distanceCalls = 0;
      const countingDistance: DistanceCalculator = (lat1, lon1, lat2, lon2) => {
        distanceCalls += 1;
        return calculateDistance(lat1, lon1, lat2, lon2);
      };

      const tokens = tokenizeSearchQuery(query);
      const matched = searchIndexedHospitals(mergedIndexed, tokens, USER_COORDS, countingDistance);

      assert.equal(
        distanceCalls,
        matched.length,
        `Expected exactly ${matched.length} distance calls for "${query}", got ${distanceCalls}`
      );
    }
  });

  it('never invokes calculateDistance during sort-only toggles', () => {
    let distanceCalls = 0;
    const countingDistance: DistanceCalculator = (lat1, lon1, lat2, lon2) => {
      distanceCalls += 1;
      return calculateDistance(lat1, lon1, lat2, lon2);
    };

    const tokens = tokenizeSearchQuery('강남 피부');
    const matched = searchIndexedHospitals(mergedIndexed, tokens, USER_COORDS, countingDistance);
    assert.ok(matched.length > 0);

    // Reset counter before sort-only toggles
    distanceCalls = 0;
    const sortedByDistance = sortHospitals(matched, 'distance');
    const sortedBySpecialist = sortHospitals(matched, 'specialist');
    const sortedByName = sortHospitals(matched, 'name');

    assert.equal(distanceCalls, 0);
    assert.equal(sortedByDistance.length, matched.length);
    assert.equal(sortedBySpecialist.length, matched.length);
    assert.equal(sortedByName.length, matched.length);
  });
});
