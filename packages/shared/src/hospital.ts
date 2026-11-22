export interface Hospital {
  id: string;
  name: string;
  specialistCount: number;
  doctors: string[];
  category: string;
  address: string;
  addressDetail: string;
  lat: number;
  lng: number;
  distance?: number;
  tel: string;
  openingHours: string;
  isOpen: boolean;
  specialties: string[];
  treatments: string[];
  hasInsuranceClaim: boolean;
  parking: boolean;
  stationInfo: string;
}

export type SortOption = 'distance' | 'specialist' | 'name';

export type ViewMode = 'list' | 'map';

export interface HiraApiItem {
  yadmNm: string;
  addr: string;
  telno?: string;
  clCd?: number | string;
  clCdNm?: string;
  mdeptSdrCnt?: number | string;
  drTotCnt?: number | string;
  distance?: number | string;
  XPos?: number | string;
  YPos?: number | string;
  ykiho?: string;
  emdongNm?: string;
  postNo?: string;
}

export interface HiraApiResponse {
  response?: {
    header?: {
      resultCode: string;
      resultMsg: string;
    };
    body?: {
      items?: {
        item?: HiraApiItem | HiraApiItem[];
      };
      numOfRows?: number;
      pageNo?: number;
      totalCount?: number;
    };
  };
}

export interface HospitalsApiResponse {
  source: 'kv' | 'hira' | 'unconfigured';
  updatedAt: string | null;
  count: number;
  hospitals: Hospital[];
  error?: string;
}

/**
 * tel: 프로토콜 인젝션 방지를 위해 숫자와 하이픈/플러스 기호만 허용
 */
export function sanitizePhoneForTel(tel: string): string {
  return (tel || '').replace(/[^0-9+-]/g, '');
}

/**
 * 주소를 메인 도로명과 상세 주소로 분리
 */
export function splitAddress(fullAddr: string): { address: string; addressDetail: string } {
  if (!fullAddr) return { address: '', addressDetail: '' };

  if (fullAddr.includes(',')) {
    const parts = fullAddr.split(',');
    return {
      address: parts[0].trim(),
      addressDetail: parts.slice(1).join(',').trim(),
    };
  }

  const match = fullAddr.match(/^(.*?[길로]\s*\d+(?:-\d+)?)(.*)$/);
  if (match) {
    return {
      address: match[1].trim(),
      addressDetail: match[2].trim() || '상세 주소 문의',
    };
  }

  return {
    address: fullAddr,
    addressDetail: '',
  };
}

/**
 * 심평원(HIRA) 원본 응답 항목을 피부과 전문의 표준 Hospital 배열로 정규화
 */
export function normalizeHiraItems(
  items: HiraApiItem | HiraApiItem[] | undefined,
  fallbackLat = 37.5665,
  fallbackLng = 126.978
): Hospital[] {
  if (!items) return [];
  const list: HiraApiItem[] = Array.isArray(items) ? items : [items];

  const filtered = list.filter((item) => {
    const name = item.yadmNm || '';
    if (name.includes('치과') || name.includes('한의원') || name.includes('요양')) {
      return false;
    }
    const specialistCount = Number(item.mdeptSdrCnt) || 0;
    return name.includes('피부과') || specialistCount > 0;
  });

  return filtered.map((item, idx) => {
    const { address, addressDetail } = splitAddress(item.addr || '');
    const specialistCount = Number(item.mdeptSdrCnt) || 1;
    const distanceMeters = item.distance ? Math.round(Number(item.distance)) : undefined;

    return {
      id: item.ykiho || `hosp-${idx}-${item.yadmNm}`,
      name: item.yadmNm,
      specialistCount,
      doctors: [],
      category: item.clCdNm ? `${item.clCdNm} (피부과 전문의)` : '피부과 전문의 의원',
      address,
      addressDetail: addressDetail || (item.emdongNm ? `(${item.emdongNm})` : ''),
      lat: item.YPos ? Number(item.YPos) : fallbackLat,
      lng: item.XPos ? Number(item.XPos) : fallbackLng,
      distance: distanceMeters,
      tel: item.telno || '전화번호 정보 없음',
      openingHours: '',
      isOpen: true,
      specialties: [],
      treatments: [],
      hasInsuranceClaim: false,
      parking: false,
      stationInfo: item.emdongNm ? `${item.emdongNm} 인근` : '',
    };
  });
}
