export {
  calculateDistance,
  formatDistance,
  REGION_COORDS,
  getRegionCoords,
} from '@real-derm-finder/shared';

const GEOCODER_CACHE_KEY_PREFIX = 'rdf_revgeo:v1';
const GEOCODER_CACHE_TTL_MS = 60 * 60 * 1000; // 1시간
const GEOCODER_ZOOM = 14;

interface GeocoderCacheEntry {
  ts: number;
  name: string;
}

function readGeocoderCache(lat: number, lng: number): string | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(`${GEOCODER_CACHE_KEY_PREFIX}:${lat},${lng}`);
    if (!raw) return null;
    const entry = JSON.parse(raw) as GeocoderCacheEntry;
    if (typeof entry !== 'object' || entry === null) return null;
    if (typeof entry.name !== 'string') return null;
    if (Date.now() - entry.ts > GEOCODER_CACHE_TTL_MS) return null;
    return entry.name;
  } catch {
    return null;
  }
}

function writeGeocoderCache(lat: number, lng: number, name: string): void {
  try {
    if (typeof localStorage === 'undefined') return;
    const entry: GeocoderCacheEntry = { ts: Date.now(), name };
    localStorage.setItem(`${GEOCODER_CACHE_KEY_PREFIX}:${lat},${lng}`, JSON.stringify(entry));
  } catch {
    // 저장 실패(쿼터/시크릿 모드 등) 시 무시
  }
}

/** 동일 좌표 동시 역지오코딩 중복 네트워크 호출 제거 */
const inFlightReverse: Map<string, Promise<string | null>> = new Map();

function geocoderBaseUrl(): string {
  const viteEnv = (import.meta as { env?: { VITE_GEOCODER_BASE_URL?: string } }).env;
  if (viteEnv && viteEnv.VITE_GEOCODER_BASE_URL) {
    return viteEnv.VITE_GEOCODER_BASE_URL;
  }
  return '/api/reverse';
}

/**
 * 위도/경도 좌표를 행정구역 이름(예: "서울 중구 태평로1가 근처")으로 역지오코딩
 *
 * 호출 경로: same-origin Worker 프록시 `/api/reverse` (기본값). 브라우저 fetch에서는
 * User-Agent를 설정할 수 없어(Chrome silently drop, MDN/Chromium 571722) 프록시가
 * upstream을 대신 호출하며 정책 요구 User-Agent를 서버 측에서 설정합니다.
 * Nominatim 1 req/s 합산 정책 대응: 1시간 localStorage 캐시 + 동시 중복 제거.
 */
export async function reverseGeocode(lat: number, lng: number): Promise<string> {
  const cached = readGeocoderCache(lat, lng);
  if (cached !== null) return cached;

  const flightKey = `${lat},${lng},${GEOCODER_ZOOM}`;
  const existing = inFlightReverse.get(flightKey);
  if (existing) {
    const shared = await existing;
    if (shared !== null) {
      writeGeocoderCache(lat, lng, shared);
      return shared;
    }
  }

  const promise = fetchGeocoderName(lat, lng).finally(() => {
    if (inFlightReverse.get(flightKey) === promise) inFlightReverse.delete(flightKey);
  });
  inFlightReverse.set(flightKey, promise);

  try {
    const name = await promise;
    if (name !== null) writeGeocoderCache(lat, lng, name);
    return name ?? fallbackRegionName(lat, lng);
  } catch {
    return fallbackRegionName(lat, lng);
  }
}

async function fetchGeocoderName(lat: number, lng: number): Promise<string | null> {
  const base = geocoderBaseUrl();
  const separator = base.includes('?') ? '&' : '?';
  const url = `${base}${separator}format=json&lat=${lat}&lon=${lng}&zoom=${GEOCODER_ZOOM}&accept-language=ko`;

  let res: Response;
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);
    try {
      res = await fetch(url, { signal: controller.signal });
    } finally {
      clearTimeout(timeoutId);
    }
  } catch {
    return null;
  }
  if (!res.ok) return null;
  let data: { address?: Record<string, string>; display_name?: string } | null = null;
  try {
    data = (await res.json()) as { address?: Record<string, string>; display_name?: string };
  } catch {
    return null;
  }
  if (!data) return null;
  const addr = data.address || {};
  const province = addr.province || addr.state || '';
  const city = addr.city || addr.county || addr.town || '';
  const district = addr.city_district || addr.borough || '';
  const dong = addr.quarter || addr.suburb || addr.neighbourhood || addr.village || '';

  const parts = [province, city, district, dong].filter(Boolean);
  if (parts.length > 0) {
    const unique = Array.from(new Set(parts));
    return `${unique.slice(-2).join(' ')} 근처`;
  }
  if (data.display_name) {
    const firstParts = data.display_name
      .split(',')
      .slice(0, 3)
      .map((s: string) => s.trim())
      .reverse()
      .join(' ');
    return `${firstParts} 근처`;
  }
  return null;
}

function fallbackRegionName(lat: number, lng: number): string {
  // 폴백: 대략적인 좌표 바운딩 박스로 한국 주요 지역 판정
  if (lat > 37.55 && lat < 37.585 && lng > 126.96 && lng < 127.01) {
    return '서울 중구·종로구 근처';
  }
  if (lat > 37.65 && lat < 37.85 && lng > 126.65 && lng < 126.90) {
    return '경기도 파주시 운정·야당동 근처';
  }
  if (lat > 37.60 && lat < 37.75 && lng > 126.70 && lng < 126.95) {
    return '경기도 고양시 일산동구 근처';
  }
  if (lat > 37.47 && lat < 37.53 && lng > 127.00 && lng < 127.08) {
    return '서울 강남구 역삼·도곡동 근처';
  }
  if (lat > 37.54 && lat < 37.58 && lng > 126.91 && lng < 126.96) {
    return '서울 마포·서대문구 신촌동 근처';
  }
  if (lat > 37.50 && lat < 37.54 && lng > 127.07 && lng < 127.14) {
    return '서울 송파구 잠실동 근처';
  }
  if (lat > 37.35 && lat < 37.42 && lng > 127.10 && lng < 127.16) {
    return '경기도 성남시 분당구 서현동 근처';
  }

  return `위도 ${lat.toFixed(3)}, 경도 ${lng.toFixed(3)} 인근`;
}
