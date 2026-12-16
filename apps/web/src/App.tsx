import { useState, useMemo, useEffect, useCallback, useRef, useDeferredValue } from 'react';
import type { Hospital, SortOption, ViewMode } from '@real-derm-finder/shared';
import { sanitizePhoneForTel } from '@real-derm-finder/shared';
import { AmbientBackground } from './components/AmbientBackground';
import { Header } from './components/Header';
import { FilterBar } from './components/FilterBar';
import { HospitalCard } from './components/HospitalCard';
import { HospitalCardSkeleton } from './components/HospitalCardSkeleton';
import { InteractiveMap } from './components/InteractiveMap';
import { HospitalDetailModal } from './components/HospitalDetailModal';
import { useTheme } from './hooks/useTheme';
import { useBookmarks } from './hooks/useBookmarks';
import { useToast } from './hooks/useToast';
import { calculateDistance, formatDistance, reverseGeocode, getRegionCoords } from './utils/location';
import { HeartIcon, PhoneIcon } from './components/icons';
import {
  type FetchDermatologistsResult,
  fetchNearbyDermatologists,
  findFallbackHospitalById,
  loadFallbackHospitals,
} from './services/hira';

const DEFAULT_COORDS = {
  lat: 37.5665,
  lng: 126.9780,
};

const DEFAULT_RADIUS_KM = 3;

const PAGE_SIZE = 20;

const FALLBACK_SNAPSHOT_DATE = '2026.11.03';

const RECENT_SEARCH_KEY = 'rdf_recent_searches';
const MAX_RECENT_SEARCHES = 5;
const RECOMMENDED_REGIONS = ['서울 중구', '강남', '서초', '분당', '파주', '송파', '마포'];

function loadRecentSearches(): string[] {
  try {
    const raw = window.localStorage.getItem(RECENT_SEARCH_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed)
      ? parsed.filter((v): v is string => typeof v === 'string').slice(0, MAX_RECENT_SEARCHES)
      : [];
  } catch {
    return [];
  }
}

/** 공백으로 분리한 각 토큰이 병원 정보 어딘가에 포함되는지(AND) 검사합니다. */
function matchesSearchTokens(hosp: Hospital, tokens: string[]): boolean {
  const haystacks = [hosp.name, hosp.address, hosp.addressDetail, hosp.stationInfo].map((s) =>
    s.toLowerCase()
  );
  return tokens.every((token) => haystacks.some((field) => field.includes(token)));
}

function sortHospitals(list: Hospital[], sortOption: SortOption): Hospital[] {
  const sorted = [...list];
  if (sortOption === 'specialist') {
    sorted.sort((a, b) => b.specialistCount - a.specialistCount || (a.distance ?? 0) - (b.distance ?? 0));
  } else if (sortOption === 'name') {
    sorted.sort((a, b) => a.name.localeCompare(b.name, 'ko'));
  } else {
    sorted.sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));
  }
  return sorted;
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fallback below
    }
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

function formatUpdatedDateTimeKst(isoString: string | null): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';

  const parts = new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date);

  const year = parts.find((p) => p.type === 'year')?.value;
  const month = parts.find((p) => p.type === 'month')?.value;
  const day = parts.find((p) => p.type === 'day')?.value;
  const hour = parts.find((p) => p.type === 'hour')?.value;
  const minute = parts.find((p) => p.type === 'minute')?.value;
  return year && month && day && hour && minute
    ? `${year}.${month}.${day} ${hour}:${minute}`
    : '';
}

function getInitialDeepLinkHospitalId(): string | null {
  if (typeof window === 'undefined') return null;
  return new URLSearchParams(window.location.search).get('hospital');
}

export function App() {
  const { isDark, themePreference, setThemePreference } = useTheme();
  const { bookmarkedIds, isBookmarked, toggleBookmark, bookmarkCount } = useBookmarks();
  const { toastMessage, toastAction, toastKey, showToast, handleToastAction } = useToast();
  const scrollProgressRef = useRef<HTMLDivElement>(null);

  const [initialDeepLinkId] = useState<string | null>(getInitialDeepLinkHospitalId);
  const [fallbackHospitals, setFallbackHospitals] = useState<Hospital[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  // 입력값 자체는 즉시 반영하되, 무거운 전국 필터링은 deferred 값으로 수행합니다.
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [recentSearches, setRecentSearches] = useState<string[]>(loadRecentSearches);
  const [sortOption, setSortOption] = useState<SortOption>('distance');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [showBookmarksOnly, setShowBookmarksOnly] = useState(false);

  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState<boolean>(false);

  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number }>(DEFAULT_COORDS);
  const [locationName, setLocationName] = useState<string>('위치 찾는 중...');
  const [isLocating, setIsLocating] = useState<boolean>(true);
  const [hasLocationFix, setHasLocationFix] = useState<boolean>(false);
  const [locationDenied, setLocationDenied] = useState<boolean>(false);
  const [hoveredHospitalId, setHoveredHospitalId] = useState<string | null>(null);

  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [isLoadingHospitals, setIsLoadingHospitals] = useState<boolean>(true);
  const [hospitalLoadError, setHospitalLoadError] = useState<string | null>(null);
  const [dataUpdatedAt, setDataUpdatedAt] = useState<string | null>(null);
  const [isFallbackData, setIsFallbackData] = useState<boolean>(false);
  const [radiusKm, setRadiusKm] = useState<number>(DEFAULT_RADIUS_KM);

  useEffect(() => {
    const progress = scrollProgressRef.current;
    if (!progress) return;

    let frameId: number | null = null;
    let lastProgress = -1;

    const updateProgress = () => {
      if (frameId !== null) return;

      frameId = window.requestAnimationFrame(() => {
        frameId = null;

        const root = document.documentElement;
        const maxScroll = root.scrollHeight - root.clientHeight;
        if (maxScroll <= 0) {
          progress.style.visibility = 'hidden';
          progress.style.setProperty('--scroll-progress', '0');
          lastProgress = 0;
          return;
        }

        const scrollPosition = Math.max(window.scrollY, root.scrollTop, document.body.scrollTop);
        const ratio = maxScroll - scrollPosition <= 1 ? 1 : Math.min(Math.max(scrollPosition / maxScroll, 0), 1);
        progress.style.visibility = 'visible';
        if (ratio !== lastProgress) {
          progress.style.setProperty('--scroll-progress', String(ratio));
          lastProgress = ratio;
        }
      });
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);

    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
      if (frameId !== null) window.cancelAnimationFrame(frameId);
    };
  }, []);

  const requestIdRef = useRef<number>(0);
  const locationRequestIdRef = useRef<number>(0);
  const locationRequestPendingRef = useRef<boolean>(false);
  const hasLocationFixRef = useRef<boolean>(false);
  const modalHistoryPushedRef = useRef<boolean>(false);
  const listScrollYRef = useRef<number>(0);

  // 검색어가 일정 시간 유지되면 최근 검색어로 저장합니다.
  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) return;
    const timer = window.setTimeout(() => {
      setRecentSearches((prev) => {
        const next = [q, ...prev.filter((item) => item !== q)].slice(0, MAX_RECENT_SEARCHES);
        try {
          window.localStorage.setItem(RECENT_SEARCH_KEY, JSON.stringify(next));
        } catch {
          // 저장 실패 시에도 화면 상태는 유지합니다.
        }
        return next;
      });
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  const handleClearRecentSearches = useCallback(() => {
    setRecentSearches([]);
    try {
      window.localStorage.removeItem(RECENT_SEARCH_KEY);
    } catch {
      // ignore
    }
  }, []);

  // 전국 검색/저장 목록/딥링크가 필요한 경우에만 폴백 데이터를 불러옵니다.
  const fallbackLoadRequestedRef = useRef<boolean>(false);
  useEffect(() => {
    const needsFallback =
      Boolean(initialDeepLinkId) ||
      deferredSearchQuery.trim().length > 0 ||
      showBookmarksOnly;
    if (!needsFallback || fallbackLoadRequestedRef.current) return;
    fallbackLoadRequestedRef.current = true;

    let isMounted = true;
    void loadFallbackHospitals().then((list) => {
      if (isMounted) setFallbackHospitals(list);
    });
    return () => {
      isMounted = false;
    };
  }, [initialDeepLinkId, deferredSearchQuery, showBookmarksOnly]);

  // 딥링크로 열린 병원은 폴백 로드 완료 후 상세 모달로 엽니다.
  useEffect(() => {
    if (!initialDeepLinkId) return;
    let isMounted = true;
    void findFallbackHospitalById(
      initialDeepLinkId,
      DEFAULT_COORDS.lat,
      DEFAULT_COORDS.lng
    ).then((hosp) => {
      if (!isMounted || !hosp) return;
      setSelectedHospital(hosp);
      setIsDetailOpen(true);
    });
    return () => {
      isMounted = false;
    };
  }, [initialDeepLinkId]);

  const applyFetchMeta = useCallback((result: FetchDermatologistsResult) => {
    if (result.updatedAt) {
      setDataUpdatedAt(result.updatedAt);
    }
    setIsFallbackData(result.source === 'fallback');
  }, []);

  const mapFocusCoords = useMemo(() => {
    const q = searchQuery.trim();
    if (q) {
      const matched = getRegionCoords(q);
      if (matched) return { lat: matched.lat, lng: matched.lng };
    }
    return userCoords;
  }, [searchQuery, userCoords]);

  // 비동기 심평원 병원 목록 조회 (최신 요청만 반영하여 레이스 컨디션 방지)
  const loadHospitals = useCallback(
    async (lat: number, lng: number, rKm: number) => {
      const reqId = ++requestIdRef.current;
      setIsLoadingHospitals(true);
      setHospitalLoadError(null);
      try {
        const result = await fetchNearbyDermatologists(lat, lng, rKm * 1000);
        if (reqId === requestIdRef.current) {
          setHospitals(result.hospitals);
          applyFetchMeta(result);
        }
      } catch (err) {
        console.error('[HIRA] Failed to fetch hospitals:', err);
        if (reqId === requestIdRef.current) {
          setHospitals([]);
          setHospitalLoadError('병원 목록을 불러오지 못했습니다.');
        }
      } finally {
        if (reqId === requestIdRef.current) {
          setIsLoadingHospitals(false);
        }
      }
    },
    [applyFetchMeta]
  );

  // 앱 진입 시 초기 데이터 및 GPS 위치 로드
  useEffect(() => {
    let isMounted = true;

    const initialReqId = ++requestIdRef.current;
    fetchNearbyDermatologists(DEFAULT_COORDS.lat, DEFAULT_COORDS.lng, DEFAULT_RADIUS_KM * 1000)
      .then((result) => {
        if (!isMounted || initialReqId !== requestIdRef.current) return;
        setHospitals(result.hospitals);
        applyFetchMeta(result);
        setIsLoadingHospitals(false);
      })
      .catch(() => {
        if (isMounted && initialReqId === requestIdRef.current) {
          setIsLoadingHospitals(false);
          setHospitalLoadError('병원 목록을 불러오지 못했습니다.');
        }
      });

    if (!navigator.geolocation) {
      locationRequestPendingRef.current = false;
      reverseGeocode(DEFAULT_COORDS.lat, DEFAULT_COORDS.lng).then((fallbackName) => {
        if (!isMounted) return;
        setIsLocating(false);
        setLocationName(fallbackName || '서울 중구 근처');
      });
      return () => {
        isMounted = false;
      };
    }

    const locationRequestId = ++locationRequestIdRef.current;
    locationRequestPendingRef.current = true;
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        if (!isMounted || locationRequestId !== locationRequestIdRef.current) return;
        const { latitude, longitude } = position.coords;
        hasLocationFixRef.current = true;
        setHasLocationFix(true);
        setLocationDenied(false);
        const gpsReqId = ++requestIdRef.current;
        setUserCoords({ lat: latitude, lng: longitude });

        const namePromise = reverseGeocode(latitude, longitude);
        try {
          const [resolvedName, result] = await Promise.all([
            namePromise,
            fetchNearbyDermatologists(latitude, longitude, DEFAULT_RADIUS_KM * 1000),
          ]);
          if (!isMounted || locationRequestId !== locationRequestIdRef.current) return;
          setLocationName(resolvedName);

          if (gpsReqId === requestIdRef.current) {
            setHospitals(result.hospitals);
            applyFetchMeta(result);
            setIsLoadingHospitals(false);
          }
        } catch (error) {
          console.error('[HIRA] Failed to fetch GPS-centered hospitals:', error);
          if (!isMounted || locationRequestId !== locationRequestIdRef.current) return;
          setLocationName(await namePromise);
          if (gpsReqId === requestIdRef.current) {
            setIsLoadingHospitals(false);
            setHospitalLoadError('병원 목록을 불러오지 못했습니다.');
          }
        } finally {
          if (isMounted && locationRequestId === locationRequestIdRef.current) {
            setIsLocating(false);
            locationRequestPendingRef.current = false;
          }
        }
      },
      async (error) => {
        if (!isMounted || locationRequestId !== locationRequestIdRef.current) return;
        const fallbackName = await reverseGeocode(DEFAULT_COORDS.lat, DEFAULT_COORDS.lng);
        if (!isMounted || locationRequestId !== locationRequestIdRef.current) return;
        setIsLocating(false);
        setLocationName(fallbackName);
        locationRequestPendingRef.current = false;

        if (error.code === error.PERMISSION_DENIED) {
          setLocationDenied(true);
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 7000,
        maximumAge: 0,
      }
    );

    return () => {
      isMounted = false;
      locationRequestIdRef.current += 1;
      locationRequestPendingRef.current = false;
    };
  }, [applyFetchMeta, showToast]);

  // 수동 GPS 재측정
  const handleRefreshLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setIsLocating(false);
      setLocationName('위치 정보 미지원');
      showToast('이 기기는 위치 정보(GPS)를 지원하지 않습니다.');
      return;
    }

    if (locationRequestPendingRef.current) return;

    const locationRequestId = ++locationRequestIdRef.current;
    locationRequestPendingRef.current = true;
    setIsLocating(true);
    showToast('내 주변 GPS 위치를 찾는 중입니다...');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        if (locationRequestId !== locationRequestIdRef.current) return;
        const { latitude, longitude } = position.coords;
        hasLocationFixRef.current = true;
        setHasLocationFix(true);
        setLocationDenied(false);
        setUserCoords({ lat: latitude, lng: longitude });

        const resolvedName = await reverseGeocode(latitude, longitude);
        if (locationRequestId !== locationRequestIdRef.current) return;
        setLocationName(resolvedName);
        setIsLocating(false);
        locationRequestPendingRef.current = false;
        showToast(`현재 위치 설정 완료 (${resolvedName})`);
        loadHospitals(latitude, longitude, radiusKm);
      },
      async (error) => {
        if (locationRequestId !== locationRequestIdRef.current) return;
        const fallbackName = await reverseGeocode(userCoords.lat, userCoords.lng);
        if (locationRequestId !== locationRequestIdRef.current) return;
        setIsLocating(false);
        locationRequestPendingRef.current = false;
        setLocationName(fallbackName);

        let errorMsg = '위치 정보를 가져오지 못했습니다.';
        if (error.code === error.PERMISSION_DENIED) {
          errorMsg = '위치 권한을 허용하시면 가까운 병원이 자동 정렬됩니다.';
          setLocationDenied(true);
        } else if (error.code === error.TIMEOUT) {
          errorMsg = '위치 응답 시간이 초과되었습니다.';
        }
        showToast(errorMsg);
        loadHospitals(userCoords.lat, userCoords.lng, radiusKm);
      },
      {
        enableHighAccuracy: true,
        timeout: 7000,
        maximumAge: 0,
      }
    );
  }, [loadHospitals, radiusKm, showToast, userCoords.lat, userCoords.lng]);

  useEffect(() => {
    if (!navigator.geolocation || !navigator.permissions?.query) return;

    let isMounted = true;
    let permissionStatus: PermissionStatus | undefined;
    let previousState: PermissionState | null = null;
    const handlePermissionChange = () => {
      const nextState = permissionStatus?.state;
      if (!nextState) return;

      const becameGranted = nextState === 'granted' && previousState !== 'granted';
      const shouldRefresh = previousState === 'denied' || !hasLocationFixRef.current;
      if (becameGranted && shouldRefresh && !locationRequestPendingRef.current) {
        handleRefreshLocation();
      }

      previousState = nextState;
    };

    void navigator.permissions
      .query({ name: 'geolocation' })
      .then((status) => {
        if (!isMounted) return;
        permissionStatus = status;
        previousState = status.state;
        status.addEventListener('change', handlePermissionChange);
      })
      .catch((error: unknown) => {
        console.warn('[Geolocation] Permission change monitoring unavailable:', error);
      });

    return () => {
      isMounted = false;
      permissionStatus?.removeEventListener('change', handlePermissionChange);
    };
  }, [handleRefreshLocation]);

  // 반경 변경
  const handleSelectRadius = useCallback(
    (km: number) => {
      setRadiusKm(km);
      loadHospitals(userCoords.lat, userCoords.lng, km);
      showToast(`검색 반경을 ${km}km로 변경했습니다.`);
    },
    [loadHospitals, showToast, userCoords.lat, userCoords.lng]
  );

  // 병원 목록 재조회 (에러 상태 또는 폴백 데이터 안내에서 사용)
  const handleRetryLoad = useCallback(() => {
    setHospitalLoadError(null);
    loadHospitals(userCoords.lat, userCoords.lng, radiusKm);
  }, [loadHospitals, radiusKm, userCoords.lat, userCoords.lng]);

  // 검색어에서 지역명 감지 시 해당 지역 심평원 데이터 병합
  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) return;

    const matchedRegion = getRegionCoords(q);
    if (!matchedRegion) return;

    let isMounted = true;

    const timer = window.setTimeout(async () => {
      setIsLoadingHospitals(true);
      try {
        const result = await fetchNearbyDermatologists(
          matchedRegion.lat,
          matchedRegion.lng,
          10000
        );
        if (!isMounted) return;

        applyFetchMeta(result);
        setHospitals((prev) => {
          const map = new Map<string, Hospital>();
          for (const h of prev) map.set(h.id, h);
          for (const h of result.hospitals) map.set(h.id, h);
          return Array.from(map.values());
        });
      } catch (err) {
        console.error('[지역 검색 오류]', err);
      } finally {
        if (isMounted) setIsLoadingHospitals(false);
      }
    }, 300);

    return () => {
      isMounted = false;
      window.clearTimeout(timer);
    };
  }, [applyFetchMeta, searchQuery]);

  // 브라우저 뒤로가기(popstate)로 상세 모달 닫기
  useEffect(() => {
    const handlePopState = () => {
      if (modalHistoryPushedRef.current) {
        modalHistoryPushedRef.current = false;
        setIsDetailOpen(false);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleSelectHospital = useCallback((hosp: Hospital) => {
    setSelectedHospital(hosp);
    setIsDetailOpen(true);

    const url = new URL(window.location.href);
    url.searchParams.set('hospital', hosp.id);

    if (!modalHistoryPushedRef.current) {
      modalHistoryPushedRef.current = true;
      window.history.pushState({ modal: 'detail', hospitalId: hosp.id }, '', url.toString());
    } else {
      window.history.replaceState({ modal: 'detail', hospitalId: hosp.id }, '', url.toString());
    }
  }, []);

  // 모바일 지도: 핀 탭 시 모달을 바로 열지 않고 하단 미리보기 시트에 선택 상태만 반영합니다.
  const handleSelectHospitalOnMobileMap = useCallback((hosp: Hospital) => {
    setSelectedHospital(hosp);
  }, []);

  // 목록 ↔ 지도 전환 시 목록 스크롤 위치를 저장/복원합니다.
  const handleViewModeChange = useCallback(
    (mode: ViewMode) => {
      if (mode === 'map' && viewMode === 'list') {
        listScrollYRef.current = window.scrollY;
      }
      setViewMode(mode);
      if (mode === 'list' && viewMode === 'map') {
        window.requestAnimationFrame(() => {
          window.scrollTo({ top: listScrollYRef.current, behavior: 'auto' });
        });
      }
    },
    [viewMode]
  );

  const handleCloseDetail = useCallback(() => {
    setIsDetailOpen(false);
    if (modalHistoryPushedRef.current) {
      modalHistoryPushedRef.current = false;
      window.history.back();
    } else {
      const url = new URL(window.location.href);
      if (url.searchParams.has('hospital')) {
        url.searchParams.delete('hospital');
        window.history.replaceState(null, '', url.toString());
      }
    }
  }, []);

  const handleToggleBookmark = useCallback(
    (hosp: Hospital) => {
      const added = toggleBookmark(hosp.id);
      if (added) {
        showToast(`'${hosp.name}'을(를) 저장했습니다.`);
      } else {
        showToast(`'${hosp.name}' 저장을 해제했습니다.`, {
          durationMs: 4000,
          action: {
            label: '되돌리기',
            onAction: () => {
              toggleBookmark(hosp.id);
            },
          },
        });
      }
    },
    [showToast, toggleBookmark]
  );

  const handleCopyAddress = useCallback(
    async (address: string) => {
      const ok = await copyTextToClipboard(address);
      showToast(ok ? '도로명 주소를 복사했습니다.' : '주소 복사에 실패했습니다.');
    },
    [showToast]
  );

  const handleShareHospital = useCallback(
    async (hosp: Hospital) => {
      const url = new URL(window.location.href);
      url.searchParams.set('hospital', hosp.id);
      const shareUrl = url.toString();

      if (navigator.share) {
        try {
          await navigator.share({
            title: `${hosp.name} - 진짜 피부과 찾기`,
            text: `${hosp.name} · ${hosp.address}`,
            url: shareUrl,
          });
          return;
        } catch (err) {
          if (err instanceof DOMException && err.name === 'AbortError') {
            return;
          }
        }
      }

      const ok = await copyTextToClipboard(shareUrl);
      showToast(ok ? '병원 공유 링크를 복사했습니다.' : '공유 링크 복사에 실패했습니다.');
    },
    [showToast]
  );

  // 필터링 및 정렬된 최종 병원 목록 (검색은 deferred 쿼리 + 공백 토큰 AND 매칭)
  const filteredHospitals = useMemo(() => {
    const trimmed = deferredSearchQuery.trim().toLowerCase();
    const tokens = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];

    if (showBookmarksOnly) {
      const fallbackAll = fallbackHospitals.map((h) => ({
        ...h,
        distance: calculateDistance(userCoords.lat, userCoords.lng, h.lat, h.lng),
      }));
      const combinedMap = new Map<string, Hospital>();
      for (const h of fallbackAll) combinedMap.set(h.id, h);
      for (const h of hospitals) combinedMap.set(h.id, h);

      let bookmarkedList = Array.from(combinedMap.values())
        .filter((h) => bookmarkedIds.includes(h.id))
        .map((hosp) => ({
          ...hosp,
          distance: calculateDistance(userCoords.lat, userCoords.lng, hosp.lat, hosp.lng),
        }));

      if (tokens.length > 0) {
        bookmarkedList = bookmarkedList.filter((hosp) => matchesSearchTokens(hosp, tokens));
      }

      return sortHospitals(bookmarkedList, sortOption);
    }

    if (!trimmed) {
      const maxDistanceMeters = radiusKm * 1000;
      const nearby = hospitals
        .map((hosp) => ({
          ...hosp,
          distance: calculateDistance(userCoords.lat, userCoords.lng, hosp.lat, hosp.lng),
        }))
        .filter((hosp) => (hosp.distance ?? 0) <= maxDistanceMeters);

      return sortHospitals(nearby, sortOption);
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
      .filter((hosp) => matchesSearchTokens(hosp, tokens));

    return sortHospitals(searchList, sortOption);
  }, [bookmarkedIds, hospitals, fallbackHospitals, radiusKm, deferredSearchQuery, showBookmarksOnly, sortOption, userCoords]);

  // 검색 조건이 바뀌면 페이지네이션을 초기화합니다. (렌더 중 리셋 패턴)
  const criteriaKey = `${deferredSearchQuery}|${sortOption}|${radiusKm}|${showBookmarksOnly}|${userCoords.lat},${userCoords.lng}`;
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [prevCriteriaKey, setPrevCriteriaKey] = useState(criteriaKey);
  if (prevCriteriaKey !== criteriaKey) {
    setPrevCriteriaKey(criteriaKey);
    setVisibleCount(PAGE_SIZE);
  }
  const visibleHospitals = filteredHospitals.slice(0, visibleCount);

  return (
    <>
      <AmbientBackground />

      <div className="app-shell">
        <div className="page-scroll-progress" aria-hidden="true" ref={scrollProgressRef} />
        <div className="app-container">
          <Header
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            recentSearches={recentSearches}
            recommendedRegions={RECOMMENDED_REGIONS}
            onClearRecentSearches={handleClearRecentSearches}
            locationName={locationName}
            isLocating={isLocating}
            onRefreshLocation={handleRefreshLocation}
            viewMode={viewMode}
            onViewModeChange={handleViewModeChange}
            themePreference={themePreference}
            onThemePreferenceChange={setThemePreference}
            isDark={isDark}
          />

          <main className={`workspace-grid is-view-${viewMode}`}>
            <section className="list-column" aria-label="피부과 전문의 병원 목록">
              {/* 실시간 심평원 연결 지연 시 내장 데이터 사용 안내 */}
              {isFallbackData && !showBookmarksOnly && (
                <div className="glass-panel data-notice" role="status">
                  <span className="data-notice-text">
                    실시간 심평원 연결이 지연되어 {FALLBACK_SNAPSHOT_DATE} 기준 내장 데이터를 표시하고 있습니다.
                  </span>
                  <button
                    type="button"
                    className="glass-btn-primary data-notice-retry"
                    onClick={handleRetryLoad}
                  >
                    다시 시도
                  </button>
                </div>
              )}

              {/* 위치 미확정/권한 거부 시 기준 좌표와 다음 행동을 지속적으로 안내합니다. */}
              {!hasLocationFix && !isLocating && (
                <div className="glass-panel data-notice location-notice" role="status">
                  <span className="data-notice-text">
                    {locationDenied
                      ? '위치 권한이 없어 서울 중구 기준으로 거리를 표시합니다. 위치를 허용하면 내 주변 순서로 자동 정렬됩니다.'
                      : '위치가 아직 설정되지 않아 서울 중구 기준으로 거리를 표시합니다. 위치 재설정 또는 지역명 검색을 이용해 보세요.'}
                  </span>
                  <button
                    type="button"
                    className="glass-btn-primary data-notice-retry"
                    onClick={handleRefreshLocation}
                  >
                    위치 재설정
                  </button>
                </div>
              )}

              <FilterBar
                resultCount={filteredHospitals.length}
                searchQuery={searchQuery}
                radiusKm={radiusKm}
                onSelectRadius={handleSelectRadius}
                sortOption={sortOption}
                onSelectSort={setSortOption}
                showBookmarksOnly={showBookmarksOnly}
                onToggleBookmarksOnly={() => setShowBookmarksOnly((prev) => !prev)}
                bookmarkCount={bookmarkCount}
                onInvalidRadius={showToast}
              />

              {/* 모바일 지도 패널: 목록과 분리되어 화면을 채우고, 선택 병원 미리보기를 하단에 표시합니다. */}
              {viewMode === 'map' && (
                <div
                  id="panel-map"
                  role="tabpanel"
                  aria-labelledby="tab-map"
                  className="map-column is-mobile-visible mobile-map-panel"
                >
                  <div className="map-sticky-inner">
                    <InteractiveMap
                      hospitals={filteredHospitals}
                      selectedHospital={selectedHospital}
                      highlightedHospitalId={hoveredHospitalId}
                      onSelectHospital={handleSelectHospitalOnMobileMap}
                      userCoords={userCoords}
                      focusCoords={mapFocusCoords}
                      locationName={locationName}
                    />
                  </div>
                  {selectedHospital && (
                    <div className="glass-panel-strong mobile-map-sheet" aria-live="polite">
                      <div className="mobile-map-sheet-handle" aria-hidden="true" />
                      <div className="mobile-map-sheet-top">
                        <div className="mobile-map-sheet-badges">
                          <span className="specialist-badge">
                            피부과 전문의 <strong>{selectedHospital.specialistCount}명</strong>
                          </span>
                          {selectedHospital.distance !== undefined && (
                            <span className="distance-badge">
                              내 위치에서 {formatDistance(selectedHospital.distance)}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          className={`bookmark-icon-btn mobile-map-sheet-bookmark ${isBookmarked(selectedHospital.id) ? 'is-saved' : ''}`}
                          onClick={() => handleToggleBookmark(selectedHospital)}
                          aria-label={
                            isBookmarked(selectedHospital.id)
                              ? `${selectedHospital.name} 저장 해제`
                              : `${selectedHospital.name} 저장`
                          }
                        >
                          <HeartIcon size={18} filled={isBookmarked(selectedHospital.id)} />
                        </button>
                      </div>
                      <div className="mobile-map-sheet-info">
                        <h3 className="mobile-map-sheet-name">{selectedHospital.name}</h3>
                        <p className="mobile-map-sheet-address">
                          {selectedHospital.address}
                          {selectedHospital.stationInfo ? ` · ${selectedHospital.stationInfo}` : ''}
                        </p>
                      </div>
                      <div className="mobile-map-sheet-actions">
                        <a
                          href={`tel:${sanitizePhoneForTel(selectedHospital.tel)}`}
                          className="glass-btn mobile-map-sheet-btn"
                          aria-label={`${selectedHospital.name}에 전화 문의`}
                        >
                          <PhoneIcon size={16} />
                          <span>전화 문의</span>
                        </a>
                        <button
                          type="button"
                          className="glass-btn-primary mobile-map-sheet-btn"
                          onClick={() => handleSelectHospital(selectedHospital)}
                        >
                          상세 진료 정보
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div id="panel-list" role="tabpanel" aria-labelledby="tab-list" tabIndex={0}>
              {isLoadingHospitals && !showBookmarksOnly ? (
                <div className="hospital-list" aria-busy="true" aria-label="병원 목록 불러오는 중">
                  <HospitalCardSkeleton />
                  <HospitalCardSkeleton />
                  <HospitalCardSkeleton />
                </div>
              ) : hospitalLoadError && !showBookmarksOnly ? (
                <div className="glass-panel state-card" role="alert">
                  <h2 className="state-card-title">
                    {hospitalLoadError}
                  </h2>
                  <p className="state-card-body">
                    네트워크 연결을 확인한 뒤 다시 시도해 주세요.
                  </p>
                  <button
                    type="button"
                    className="glass-btn-primary"
                                        onClick={handleRetryLoad}
                  >
                    다시 시도
                  </button>
                </div>
              ) : filteredHospitals.length === 0 ? (
                <div className="glass-panel state-card">
                  {showBookmarksOnly ? (
                    <>
                      <h2 className="state-card-title">
                        저장한 피부과 의원이 없습니다
                      </h2>
                      <p className="state-card-body">
                        병원 카드의 하트 버튼을 눌러 자주 찾는 피부과를 저장해 보세요.
                      </p>
                      <button
                        type="button"
                        className="glass-btn-primary"
                                                onClick={() => setShowBookmarksOnly(false)}
                      >
                        전체 병원 보기
                      </button>
                    </>
                  ) : searchQuery.trim() ? (
                    <>
                      <h2 className="state-card-title">
                        '{searchQuery.trim()}' 검색 결과가 없습니다
                      </h2>
                      <p className="state-card-body">
                        일치하는 피부과 전문의 병원을 찾을 수 없습니다.
                        <br />
                        다른 병원명이나 지역명(예: 강남, 분당, 서초 등)을 입력해 보세요.
                      </p>
                      <button
                        type="button"
                        className="glass-btn-primary"
                                                onClick={() => setSearchQuery('')}
                      >
                        검색어 초기화
                      </button>
                      <div className="empty-state-regions" aria-label="추천 지역">
                        {RECOMMENDED_REGIONS.map((region) => (
                          <button
                            key={region}
                            type="button"
                            className="glass-btn suggestion-chip"
                            onClick={() => setSearchQuery(region)}
                          >
                            {region}
                          </button>
                        ))}
                      </div>
                    </>
                  ) : (
                    <>
                      <h2 className="state-card-title">
                        반경 {radiusKm}km 내 전문의 병원이 없습니다
                      </h2>
                      <p className="state-card-body">
                        상단 검색 반경({radiusKm}km)을 넓히거나 지역명으로 검색해 보세요.
                      </p>
                      <button
                        type="button"
                        className="glass-btn-primary"
                                                onClick={() => handleSelectRadius(10)}
                      >
                        반경 10km로 넓히기
                      </button>
                    </>
                  )}
                </div>
              ) : (
                <ul className="hospital-list">
                  {visibleHospitals.map((hospital) => (
                    <li
                      key={hospital.id}
                      id={`hospital-card-${hospital.id}`}
                      data-hovered={hoveredHospitalId === hospital.id ? 'true' : undefined}
                      onMouseEnter={() => setHoveredHospitalId(hospital.id)}
                      onMouseLeave={() => setHoveredHospitalId(null)}
                      onFocus={() => setHoveredHospitalId(hospital.id)}
                      onBlur={() => setHoveredHospitalId(null)}
                    >
                      <HospitalCard
                        hospital={hospital}
                        isSelected={selectedHospital?.id === hospital.id}
                        isBookmarked={isBookmarked(hospital.id)}
                        onSelect={handleSelectHospital}
                        onToggleBookmark={handleToggleBookmark}
                      />
                    </li>
                  ))}
                </ul>
              )}
              {filteredHospitals.length > visibleCount && (
                <button
                  type="button"
                  className="glass-btn load-more-btn"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                >
                  병원 더 보기 ({filteredHospitals.length - visibleCount}곳 남음)
                </button>
              )}
              </div>
            </section>

            {/* 데스크톱 스플릿 우측 sticky 지도 패널 */}
            <aside className="map-column" aria-label="주변 피부과 지도">
              <div className="map-sticky-inner">
                <InteractiveMap
                  hospitals={filteredHospitals}
                  selectedHospital={selectedHospital}
                  highlightedHospitalId={hoveredHospitalId}
                  onSelectHospital={handleSelectHospital}
                  userCoords={userCoords}
                  focusCoords={mapFocusCoords}
                  locationName={locationName}
                />
              </div>
            </aside>
          </main>
        </div>

        <footer className="app-footer">
          <div className="glass-panel footer-glass-box">
            <p className="footer-lead">
              본 서비스는 건강보험심사평가원 병원정보서비스 공공데이터를 기반으로 제공됩니다.
            </p>
            <p className="footer-sub">
              의료법 제56조를 준수하며, 환자 유인·알선이나 특정 병원 광고 수수료를 수취하지 않습니다.
            </p>
            <p className="footer-data-meta">
              {(() => {
                const formattedDateTime = formatUpdatedDateTimeKst(dataUpdatedAt);
                if (formattedDateTime) {
                  return `데이터 기준: 심평원 실시간 캐시 · 마지막 갱신 ${formattedDateTime} (KST)`;
                }
                if (isFallbackData) {
                  return `데이터 기준: 내장 데이터 (${FALLBACK_SNAPSHOT_DATE} 기준)`;
                }
                return '데이터 기준: 갱신 정보 확인 중...';
              })()}
            </p>
          </div>
        </footer>

        {toastMessage && (
          <div
            key={toastKey}
            className={`glass-toast ${toastAction ? 'is-action' : ''}`}
            role="status"
            aria-live="polite"
          >
            <span className="glass-toast-text">{toastMessage}</span>
            {toastAction && (
              <button type="button" className="glass-toast-action" onClick={handleToastAction}>
                {toastAction.label}
              </button>
            )}
          </div>
        )}

        <HospitalDetailModal
          hospital={isDetailOpen ? selectedHospital : null}
          isBookmarked={selectedHospital ? isBookmarked(selectedHospital.id) : false}
          onToggleBookmark={handleToggleBookmark}
          onCopyAddress={handleCopyAddress}
          onShareHospital={handleShareHospital}
          onClose={handleCloseDetail}
        />
      </div>
    </>
  );
}

export default App;
