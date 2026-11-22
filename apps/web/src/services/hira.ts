import {
  type HiraApiResponse,
  type Hospital,
  type HospitalsApiResponse,
  calculateDistance,
  normalizeHiraItems,
} from '@real-derm-finder/shared';
import fallbackData from '../data/fallbackHospitals.json';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_WORKER_API_URL ||
  '/api/hospitals';

function hydrateFallbackHospital(h: Hospital, userLat: number, userLng: number): Hospital {
  const dist = calculateDistance(userLat, userLng, h.lat, h.lng);
  return {
    ...h,
    distance: dist,
    isOpen: true,
    hasInsuranceClaim: false,
    parking: false,
  };
}

/**
 * 서버 장애 또는 응답 지연 시 사용할 로컬 하이브리드 폴백 데이터 조회
 */
export function getFallbackHospitals(
  lat: number,
  lng: number,
  radius = 5000
): Hospital[] {
  const allList: Hospital[] = (fallbackData as unknown as Hospital[]).map((h) =>
    hydrateFallbackHospital(h, lat, lng)
  );

  let nearby = allList.filter((h) => (h.distance ?? 0) <= radius);

  if (nearby.length === 0) {
    nearby = allList.filter((h) => (h.distance ?? 0) <= Math.max(radius, 15000));
  }

  nearby.sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));
  return nearby;
}

/**
 * 전국 피부과 전문의 전체 목록 반환 (검색 및 즐겨찾기 조회 시 사용)
 */
export function getAllFallbackHospitals(userLat: number, userLng: number): Hospital[] {
  return (fallbackData as unknown as Hospital[]).map((h) =>
    hydrateFallbackHospital(h, userLat, userLng)
  );
}

/**
 * URL 딥링크(?hospital=<id>) 등으로 특정 병원을 조회할 때 사용
 */
export function findFallbackHospitalById(
  id: string,
  userLat: number,
  userLng: number
): Hospital | null {
  const match = (fallbackData as unknown as Hospital[]).find((h) => h.id === id);
  return match ? hydrateFallbackHospital(match, userLat, userLng) : null;
}

export interface FetchDermatologistsResult {
  hospitals: Hospital[];
  updatedAt: string | null;
  source: 'kv' | 'hira' | 'fallback';
}

/**
 * 실시간 피부과 전문의 의원 목록 조회 API (Cloudflare Service Binding /api/hospitals -> 폴백 캐시)
 */
export async function fetchNearbyDermatologists(
  lat: number,
  lng: number,
  radius = 5000
): Promise<FetchDermatologistsResult> {
  const queryParams = new URLSearchParams({
    lat: String(lat),
    lng: String(lng),
    xPos: String(lng),
    yPos: String(lat),
    radius: String(radius),
    yadmNm: '피부과의원',
    numOfRows: '1000',
    _type: 'json',
  });

  const separator = API_BASE_URL.includes('?') ? '&' : '?';
  const url = `${API_BASE_URL}${separator}${queryParams.toString()}`;

  const createFallbackResult = (): FetchDermatologistsResult => ({
    hospitals: getFallbackHospitals(lat, lng, radius),
    updatedAt: null,
    source: 'fallback',
  });

  let payload: HospitalsApiResponse | HiraApiResponse | null = null;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 4000);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (response.ok) {
      payload = (await response.json()) as HospitalsApiResponse | HiraApiResponse;
    } else {
      console.warn(`[Hospital API] 서버 응답 (${response.status}) -> 내장 폴백 캐시 전환`);
      return createFallbackResult();
    }
  } catch (err) {
    console.warn('[Hospital API] 서버 연결 불가 -> 내장 폴백 캐시로 자동 전환:', err);
    return createFallbackResult();
  } finally {
    clearTimeout(timeoutId);
  }

  if (payload && 'hospitals' in payload && Array.isArray(payload.hospitals)) {
    const resolvedUpdatedAt = payload.updatedAt ?? null;
    if (payload.hospitals.length > 0) {
      return {
        hospitals: payload.hospitals,
        updatedAt: resolvedUpdatedAt,
        source: payload.source === 'hira' ? 'hira' : 'kv',
      };
    }
    return {
      hospitals: getFallbackHospitals(lat, lng, radius),
      updatedAt: resolvedUpdatedAt,
      source: 'fallback',
    };
  }

  const rawItems = (payload as HiraApiResponse | null)?.response?.body?.items?.item;
  const normalized = normalizeHiraItems(rawItems, lat, lng);
  if (normalized.length === 0) {
    return createFallbackResult();
  }

  return {
    hospitals: normalized,
    updatedAt: null,
    source: 'hira',
  };
}
