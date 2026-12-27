import Fuse from 'fuse.js';
import { calculateDistance, type Hospital, type SortOption } from '@real-derm-finder/shared';

export interface Coordinates {
  lat: number;
  lng: number;
}

export type DistanceCalculator = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
) => number;

export interface IndexedHospital {
  hospital: Hospital;
}

/**
 * 병원 검색 대상 필드를 그대로 유지한 인덱싱 엔트리를 반환합니다.
 * 매칭은 Fuse 필드 검색(`hospital.name`/`address`/`addressDetail`/`stationInfo`)이 담당합니다.
 */
export function indexHospital(hospital: Hospital): IndexedHospital {
  return { hospital };
}

/**
 * 병원 배열을 사전 인덱싱된 검색 엔트리 배열로 변환합니다.
 */
export function indexHospitals(hospitals: readonly Hospital[]): IndexedHospital[] {
  return hospitals.map(indexHospital);
}

/**
 * 폴백 병원과 실시간 주변 병원을 `id` 기준으로 병합합니다.
 * 동일한 `id`가 양쪽에 존재하면 실시간(`liveEntries`) 레코드를 유지합니다.
 */
export function mergeIndexedHospitals(
  fallbackEntries: readonly IndexedHospital[],
  liveEntries: readonly IndexedHospital[]
): IndexedHospital[] {
  const combinedMap = new Map<string, IndexedHospital>();
  for (let i = 0; i < fallbackEntries.length; i++) {
    const entry = fallbackEntries[i];
    combinedMap.set(entry.hospital.id, entry);
  }
  for (let i = 0; i < liveEntries.length; i++) {
    const entry = liveEntries[i];
    combinedMap.set(entry.hospital.id, entry);
  }
  return Array.from(combinedMap.values());
}

/**
 * 검색어를 소문자 공백 토큰 배열로 분리합니다.
 */
export function tokenizeSearchQuery(query: string): string[] {
  const trimmed = query.trim().toLowerCase();
  return trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
}

/**
 * Fuse.js Token Search 인스턴스를 생성합니다.
 * useTokenSearch: true — 다중 단어 각각 fuzzy 매칭 + BM25-style IDF 랭킹
 * tokenMatch: 'all' — 모든 토큰 매칭(기존 AND 의미 유지)
 */
function createFuseIndex(entries: readonly IndexedHospital[]): Fuse<IndexedHospital> {
  return new Fuse<IndexedHospital>(entries as IndexedHospital[], {
    keys: ['hospital.name', 'hospital.address', 'hospital.addressDetail', 'hospital.stationInfo'],
    useTokenSearch: true,
    tokenMatch: 'all',
    includeScore: true,
    threshold: 0.3,
    ignoreLocation: true,
    minMatchCharLength: 1,
  });
}

/**
 * 동일 배열 참조(useMemo 결과)에 대해 Fuse 인스턴스를 재사용해 검색 호출마다 인덱스를 재구축하지 않습니다.
 */
const fuseCache = new WeakMap<readonly IndexedHospital[], Fuse<IndexedHospital>>();

function getFuseIndex(entries: readonly IndexedHospital[]): Fuse<IndexedHospital> {
  let fuse = fuseCache.get(entries);
  if (!fuse) {
    fuse = createFuseIndex(entries);
    fuseCache.set(entries, fuse);
  }
  return fuse;
}

/**
 * 사전 인덱싱된 목록을 Fuse Token Search(오타 허용 AND)로 필터링한 뒤,
 * 매칭된 병원에 대해서만 거리를 1회 계산하고 얕게 복제해 반환합니다.
 * 반환 순서는 Fuse 관련도 순이며 sortHospitals의 stable sort가 동점 시 이 순서를 유지합니다.
 */
export function searchIndexedHospitals(
  indexedHospitals: readonly IndexedHospital[],
  tokens: readonly string[],
  userCoords: Coordinates,
  distanceFn: DistanceCalculator = calculateDistance
): Hospital[] {
  if (tokens.length === 0) return [];
  const fuse = getFuseIndex(indexedHospitals);
  const query = tokens.join(' ');
  const results = fuse.search(query);
  const matched: Hospital[] = [];
  for (let i = 0; i < results.length; i++) {
    const { item } = results[i];
    const { hospital } = item;
    matched.push({
      ...hospital,
      distance: distanceFn(userCoords.lat, userCoords.lng, hospital.lat, hospital.lng),
    });
  }
  return matched;
}

/**
 * 현재 위치 기준 반경(`radiusKm`) 이내의 주변 병원만 거리를 계산해 반환합니다.
 */
export function filterNearbyHospitals(
  hospitals: readonly Hospital[],
  userCoords: Coordinates,
  radiusKm: number,
  distanceFn: DistanceCalculator = calculateDistance
): Hospital[] {
  const maxDistanceMeters = radiusKm * 1000;
  const nearby: Hospital[] = [];
  for (let i = 0; i < hospitals.length; i++) {
    const hospital = hospitals[i];
    const distance = distanceFn(userCoords.lat, userCoords.lng, hospital.lat, hospital.lng);
    if (distance <= maxDistanceMeters) {
      nearby.push({
        ...hospital,
        distance,
      });
    }
  }
  return nearby;
}

/**
 * 정렬 옵션에 따라 병원 목록의 새 정렬 배열을 반환합니다.
 * (거리/전문의 정렬 우선; 동점 시 입력 순서=Fuse 관련도 순 유지로 score 보조)
 */
export function sortHospitals(list: readonly Hospital[], sortOption: SortOption): Hospital[] {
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
