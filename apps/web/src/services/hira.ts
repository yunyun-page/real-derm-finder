import {
  type HiraApiResponse,
  type Hospital,
  type HospitalsApiResponse,
  calculateDistance,
  normalizeHiraItems,
} from '@real-derm-finder/shared';

const API_BASE_URL =
  (typeof import.meta.env !== 'undefined' ? import.meta.env.VITE_API_BASE_URL : undefined) ||
  (typeof import.meta.env !== 'undefined' ? import.meta.env.VITE_WORKER_API_URL : undefined) ||
  '/api/hospitals';

export function isWorkerApiEndpoint(baseUrl: string): boolean {
  if (baseUrl.startsWith('/')) {
    return true;
  }
  try {
    const parsed = new URL(baseUrl);
    const normalizedPath = parsed.pathname.replace(/\/+$/, '');
    return normalizedPath === '/api/hospitals' || normalizedPath === '';
  } catch {
    return false;
  }
}

export function buildHospitalRequestUrl(
  baseUrl: string,
  lat: number,
  lng: number,
  radius: number
): string {
  const queryParams = isWorkerApiEndpoint(baseUrl)
    ? new URLSearchParams({
        lat: String(lat),
        lng: String(lng),
        radius: String(radius),
      })
    : new URLSearchParams({
        lat: String(lat),
        lng: String(lng),
        xPos: String(lng),
        yPos: String(lat),
        radius: String(radius),
        yadmNm: '피부과의원',
        numOfRows: '1000',
        _type: 'json',
      });

  const separator = baseUrl.includes('?') ? '&' : '?';
  return `${baseUrl}${separator}${queryParams.toString()}`;
}

function hydrateFallbackHospital(h: Hospital, userLat: number, userLng: number): Hospital {
  const dist = calculateDistance(userLat, userLng, h.lat, h.lng);
  return {
    ...h,
    distance: dist,
  };
}

// 폴백 데이터(약 380KB)는 메인 번들에 넣지 않고 공개 에셋으로 분리해 필요할 때만 불러옵니다.
let fallbackCache: Hospital[] | null = null;
let fallbackPromise: Promise<Hospital[]> | null = null;

export function loadFallbackHospitals(): Promise<Hospital[]> {
  if (fallbackCache) return Promise.resolve(fallbackCache);
  if (!fallbackPromise) {
    const baseUrl = typeof import.meta.env !== 'undefined' ? import.meta.env.BASE_URL : '/';
    const url = `${baseUrl}data/fallbackHospitals.json`;
    fallbackPromise = fetch(url)
      .then((res) => (res.ok ? (res.json() as Promise<Hospital[]>) : []))
      .then((data) => {
        fallbackCache = Array.isArray(data) ? data : [];
        return fallbackCache;
      })
      .catch(() => {
        fallbackPromise = null;
        return [] as Hospital[];
      });
  }
  return fallbackPromise;
}

/**
 * 서버 장애 또는 응답 지연 시 사용할 로컬 하이브리드 폴백 데이터 조회
 */
export async function getFallbackHospitals(
  lat: number,
  lng: number,
  radius = 3000
): Promise<Hospital[]> {
  const raw = await loadFallbackHospitals();
  const allList: Hospital[] = raw.map((h) => hydrateFallbackHospital(h, lat, lng));

  let nearby = allList.filter((h) => (h.distance ?? 0) <= radius);

  if (nearby.length === 0) {
    nearby = allList.filter((h) => (h.distance ?? 0) <= Math.max(radius, 15000));
  }

  nearby.sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));
  return nearby;
}

/**
 * URL 딥링크(?hospital=<id>) 등으로 특정 병원을 조회할 때 사용
 */
export async function findFallbackHospitalById(
  id: string,
  userLat: number,
  userLng: number
): Promise<Hospital | null> {
  const raw = await loadFallbackHospitals();
  const match = raw.find((h) => h.id === id);
  return match ? hydrateFallbackHospital(match, userLat, userLng) : null;
}

export interface FetchDermatologistsResult {
  hospitals: Hospital[];
  updatedAt: string | null;
  source: 'kv' | 'hira' | 'fallback';
}

export function isAbortError(err: unknown): boolean {
  return (
    (err instanceof DOMException && err.name === 'AbortError') ||
    (err instanceof Error && err.name === 'AbortError')
  );
}

function createAbortError(signal?: AbortSignal): DOMException {
  if (signal?.reason instanceof DOMException && signal.reason.name === 'AbortError') {
    return signal.reason;
  }
  return new DOMException('The operation was aborted.', 'AbortError');
}

/**
 * 실시간 피부과 전문의 의원 목록 조회 API (Cloudflare Service Binding /api/hospitals -> 폴백 캐시)
 */
export async function fetchNearbyDermatologists(
  lat: number,
  lng: number,
  radius = 3000,
  signal?: AbortSignal
): Promise<FetchDermatologistsResult> {
  if (signal?.aborted) {
    throw createAbortError(signal);
  }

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

  const createFallbackResult = async (): Promise<FetchDermatologistsResult> => ({
    hospitals: await getFallbackHospitals(lat, lng, radius),
    updatedAt: null,
    source: 'fallback',
  });

  let payload: HospitalsApiResponse | HiraApiResponse | null = null;
  const controller = new AbortController();
  let abortedByExternal = false;
  const handleExternalAbort = () => {
    abortedByExternal = true;
    controller.abort(signal?.reason);
  };
  signal?.addEventListener('abort', handleExternalAbort, { once: true });
  const timeoutId = setTimeout(() => controller.abort(), 4000);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (abortedByExternal || signal?.aborted) {
      throw createAbortError(signal);
    }
    if (response.ok) {
      payload = (await response.json()) as HospitalsApiResponse | HiraApiResponse;
    } else {
      console.warn(`[Hospital API] 서버 응답 (${response.status}) -> 내장 폴백 캐시 전환`);
      return await createFallbackResult();
    }
  } catch (err) {
    if (abortedByExternal || signal?.aborted) {
      throw createAbortError(signal);
    }
    console.warn('[Hospital API] 서버 연결 불가 -> 내장 폴백 캐시로 자동 전환:', err);
    return await createFallbackResult();
  } finally {
    clearTimeout(timeoutId);
    signal?.removeEventListener('abort', handleExternalAbort);
  }

  if (abortedByExternal || signal?.aborted) {
    throw createAbortError(signal);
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
      hospitals: await getFallbackHospitals(lat, lng, radius),
      updatedAt: resolvedUpdatedAt,
      source: 'fallback',
    };
  }

  const rawItems = (payload as HiraApiResponse | null)?.response?.body?.items?.item;
  const normalized = normalizeHiraItems(rawItems, lat, lng);
  if (normalized.length === 0) {
    return await createFallbackResult();
  }

  return {
    hospitals: normalized,
    updatedAt: null,
    source: 'hira',
  };
}
