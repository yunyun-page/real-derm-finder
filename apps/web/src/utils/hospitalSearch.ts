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
  searchText: string;
}

/**
 * 병원 검색 대상 필드를 개행(`\n`)으로 결합해 한 번만 소문자로 정규화합니다.
 * 공백 기준으로 분리된 검색 토큰은 개행을 포함하지 않으므로 필드 경계를 넘어 매칭되지 않습니다.
 */
export function indexHospital(hospital: Hospital): IndexedHospital {
  return {
    hospital,
    searchText:
      `${hospital.name}\n${hospital.address}\n${hospital.addressDetail}\n${hospital.stationInfo}`.toLowerCase(),
  };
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
 * 사전 인덱싱된 병원이 모든 검색 토큰을 포함하는지(AND) 검사합니다.
 */
export function matchesIndexedHospital(
  entry: IndexedHospital,
  tokens: readonly string[]
): boolean {
  for (let i = 0; i < tokens.length; i++) {
    if (!entry.searchText.includes(tokens[i])) {
      return false;
    }
  }
  return true;
}

/**
 * 사전 인덱싱된 목록을 토큰 AND 매칭으로 먼저 필터링한 뒤,
 * 매칭된 병원에 대해서만 거리를 1회 계산하고 얕게 복제해 반환합니다.
 */
export function searchIndexedHospitals(
  indexedHospitals: readonly IndexedHospital[],
  tokens: readonly string[],
  userCoords: Coordinates,
  distanceFn: DistanceCalculator = calculateDistance
): Hospital[] {
  const matched: Hospital[] = [];
  for (let i = 0; i < indexedHospitals.length; i++) {
    const entry = indexedHospitals[i];
    if (matchesIndexedHospital(entry, tokens)) {
      const { hospital } = entry;
      matched.push({
        ...hospital,
        distance: distanceFn(userCoords.lat, userCoords.lng, hospital.lat, hospital.lng),
      });
    }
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
