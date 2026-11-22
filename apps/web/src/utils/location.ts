export {
  calculateDistance,
  formatDistance,
  REGION_COORDS,
  getRegionCoords,
} from '@real-derm-finder/shared';

/**
 * 위도/경도 좌표를 행정구역 이름(예: "서울 중구 태평로1가 근처")으로 역지오코딩
 */
export async function reverseGeocode(lat: number, lng: number): Promise<string> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=14&accept-language=ko`,
      {
        signal: controller.signal,
        headers: {
          'Accept-Language': 'ko-KR,ko;q=0.9',
        },
      }
    );
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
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
    }
  } catch {
    // 네트워크 타임아웃 또는 실패 시 좌표 기반 추정 폴백
  }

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
