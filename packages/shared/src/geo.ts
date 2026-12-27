/**
 * 두 좌표 간의 직선 거리(미터)를 계산하는 하버사인(Haversine) 공식
 */
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371e3; // 지구 반경 (미터)
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c);
}

/**
 * 거리를 사람이 읽기 좋은 문자열로 변환 (예: 350m, 1.4km)
 */
export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${meters}m`;
  }
  return `${(meters / 1000).toFixed(1)}km`;
}

/**
 * 주요 지역 검색어에 대응하는 중심 좌표 매핑
 */
export const REGION_COORDS: Record<string, { lat: number; lng: number }> = {
  // 서울 주요 구 및 번화가
  강남: { lat: 37.4979, lng: 127.0276 },
  강남구: { lat: 37.4979, lng: 127.0276 },
  역삼: { lat: 37.5006, lng: 127.0365 },
  신사: { lat: 37.5164, lng: 127.0203 },
  압구정: { lat: 37.5270, lng: 127.0284 },
  청담: { lat: 37.5242, lng: 127.0474 },
  서초: { lat: 37.4837, lng: 127.0324 },
  서초구: { lat: 37.4837, lng: 127.0324 },
  양재: { lat: 37.4845, lng: 127.0342 },
  송파: { lat: 37.5145, lng: 127.1060 },
  잠실: { lat: 37.5133, lng: 127.1001 },
  마포: { lat: 37.5663, lng: 126.9016 },
  홍대: { lat: 37.5563, lng: 126.9226 },
  신촌: { lat: 37.5598, lng: 126.9423 },
  영등포: { lat: 37.5264, lng: 126.8962 },
  여의도: { lat: 37.5227, lng: 126.9250 },
  종로: { lat: 37.5700, lng: 126.9830 },
  광화문: { lat: 37.5759, lng: 126.9768 },
  시청: { lat: 37.5665, lng: 126.9780 },
  중구: { lat: 37.5636, lng: 126.9860 },
  명동: { lat: 37.5636, lng: 126.9860 },
  용산: { lat: 37.5326, lng: 126.9900 },
  성동: { lat: 37.5633, lng: 127.0371 },
  성수: { lat: 37.5447, lng: 127.0560 },
  광진: { lat: 37.5385, lng: 127.0820 },
  건대: { lat: 37.5404, lng: 127.0692 },
  강서: { lat: 37.5509, lng: 126.8495 },
  마곡: { lat: 37.5601, lng: 126.8254 },
  양천: { lat: 37.5169, lng: 126.8665 },
  목동: { lat: 37.5250, lng: 126.8640 },
  노원: { lat: 37.6542, lng: 127.0568 },
  강동: { lat: 37.5301, lng: 127.1238 },
  동작: { lat: 37.5124, lng: 126.9393 },
  관악: { lat: 37.4784, lng: 126.9516 },
  서대문: { lat: 37.5791, lng: 126.9368 },
  은평: { lat: 37.6027, lng: 126.9291 },
  동대문: { lat: 37.5744, lng: 127.0396 },
  성북: { lat: 37.5891, lng: 127.0182 },
  중랑: { lat: 37.6063, lng: 127.0926 },
  도봉: { lat: 37.6688, lng: 127.0471 },
  강북: { lat: 37.6396, lng: 127.0255 },

  // 경기/인천
  분당: { lat: 37.3827, lng: 127.1189 },
  판교: { lat: 37.3948, lng: 127.1119 },
  성남: { lat: 37.4201, lng: 127.1265 },
  수원: { lat: 37.2636, lng: 127.0286 },
  일산: { lat: 37.6584, lng: 126.7700 },
  고양: { lat: 37.6584, lng: 126.7700 },
  파주: { lat: 37.7126, lng: 126.7615 },
  운정: { lat: 37.7126, lng: 126.7615 },
  야당: { lat: 37.7126, lng: 126.7615 },
  용인: { lat: 37.2411, lng: 127.1776 },
  수지: { lat: 37.3219, lng: 127.0980 },
  기흥: { lat: 37.2804, lng: 127.1147 },
  안양: { lat: 37.3943, lng: 126.9568 },
  평촌: { lat: 37.3943, lng: 126.9568 },
  부천: { lat: 37.5034, lng: 126.7660 },
  화성: { lat: 37.1995, lng: 126.8315 },
  동탄: { lat: 37.2002, lng: 127.0700 },
  남양주: { lat: 37.6360, lng: 127.2165 },
  하남: { lat: 37.5393, lng: 127.2148 },
  평택: { lat: 36.9921, lng: 127.1129 },
  의정부: { lat: 37.7381, lng: 127.0337 },
  김포: { lat: 37.6153, lng: 126.7156 },
  광명: { lat: 37.4786, lng: 126.8647 },
  구리: { lat: 37.5943, lng: 127.1295 },
  안산: { lat: 37.3219, lng: 126.8309 },
  시흥: { lat: 37.3802, lng: 126.8029 },
  인천: { lat: 37.4563, lng: 126.7052 },
  송도: { lat: 37.3926, lng: 126.6392 },
  청라: { lat: 37.5348, lng: 126.6543 },

  // 지방 광역시 및 주요 도시
  부산: { lat: 35.1796, lng: 129.0756 },
  해운대: { lat: 35.1631, lng: 129.1636 },
  서면: { lat: 35.1578, lng: 129.0592 },
  대구: { lat: 35.8714, lng: 128.6014 },
  수성구: { lat: 35.8582, lng: 128.6306 },
  대전: { lat: 36.3504, lng: 127.3845 },
  둔산: { lat: 36.3504, lng: 127.3845 },
  광주: { lat: 35.1595, lng: 126.8526 },
  상무지구: { lat: 35.1534, lng: 126.8517 },
  울산: { lat: 35.5384, lng: 129.3114 },
  세종: { lat: 36.4800, lng: 127.2890 },
  제주: { lat: 33.4996, lng: 126.5312 },
  제주시: { lat: 33.4996, lng: 126.5312 },
  서귀포: { lat: 33.2541, lng: 126.5601 },
  창원: { lat: 35.2280, lng: 128.6811 },
  천안: { lat: 36.8151, lng: 127.1139 },
  청주: { lat: 36.6424, lng: 127.4890 },
  전주: { lat: 35.8242, lng: 127.1480 },
  포항: { lat: 36.0190, lng: 129.3435 },
  구미: { lat: 36.1195, lng: 128.3446 },
  원주: { lat: 37.3422, lng: 127.9202 },
  춘천: { lat: 37.8813, lng: 127.7298 },
};

/**
 * 부분일치 후보를 길이 내림차순(동점 시 원본 순서)으로 정렬해 둔 키 목록.
 * 객체 순회 순서에 의존하지 않고 가장 구체적인(긴) 지역명이 우선 매칭되도록 합니다.
 */
const REGION_KEYS_BY_LENGTH: readonly string[] = Object.keys(REGION_COORDS)
  .map((key, index) => ({ key, index }))
  .sort((a, b) => b.key.length - a.key.length || a.index - b.index)
  .map((item) => item.key);

/**
 * 검색어에서 지역명이 포함되어 있는지 확인하고 중심 좌표 반환
 */
export function getRegionCoords(query: string): { lat: number; lng: number; regionName: string } | null {
  const clean = query.trim().replace(/\s+/g, '');
  if (!clean) return null;

  for (const key of REGION_KEYS_BY_LENGTH) {
    if (clean === key) {
      const coords = REGION_COORDS[key];
      return { ...coords, regionName: key };
    }
  }

  for (const key of REGION_KEYS_BY_LENGTH) {
    if (clean.includes(key)) {
      const coords = REGION_COORDS[key];
      return { ...coords, regionName: key };
    }
  }

  return null;
}
