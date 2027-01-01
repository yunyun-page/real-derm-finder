import { Suspense, lazy, useState, useMemo, useEffect, useCallback, useRef, useDeferredValue } from 'react';
import type { Hospital, SortOption, ViewMode } from '@real-derm-finder/shared';
import { sanitizePhoneForTel } from '@real-derm-finder/shared';
import { AmbientBackground } from './components/AmbientBackground';
import { Header } from './components/Header';
import { FilterBar } from './components/FilterBar';
import { HospitalCard } from './components/HospitalCard';
import { HospitalCardSkeleton } from './components/HospitalCardSkeleton';
import type { InteractiveMapHandle } from './components/InteractiveMap';
import { Toast } from './components/Toast';
import { useIsDesktop } from './hooks/useIsDesktop';
import { useTheme } from './hooks/useTheme';
import { useToast } from './hooks/useToast';
import { formatUpdatedDateTimeKst } from './utils/dateTime';
import { formatDistance, reverseGeocode, getRegionCoords } from './utils/location';
import {
  runLocationRefresh,
  shouldReloadHospitalsOnLocationError,
} from './utils/locationRefresh';
import {
  filterNearbyHospitals,
  indexHospitals,
  mergeIndexedHospitals,
  searchIndexedHospitals,
  sortHospitals,
  tokenizeSearchQuery,
} from './utils/hospitalSearch';
import { ChevronDownIcon, PhoneIcon } from './components/icons';
import {
  type FetchDermatologistsResult,
  fetchNearbyDermatologists,
  findFallbackHospitalById,
  isAbortError,
  loadFallbackHospitals,
} from './services/hira';

const InteractiveMap = lazy(() =>
  import('./components/InteractiveMap').then((mod) => ({ default: mod.InteractiveMap }))
);

const HospitalDetailModal = lazy(() =>
  import('./components/HospitalDetailModal').then((mod) => ({ default: mod.HospitalDetailModal }))
);

function MapPlaceholder() {
  return (
    <div className="map-glass-frame" role="status" aria-busy="true" aria-label="지도 불러오는 중">
      <div className="map-overlay-pill glass-pill">지도 불러오는 중...</div>
    </div>
  );
}

const DEFAULT_COORDS = {
  lat: 37.5665,
  lng: 126.9780,
};

const DEFAULT_RADIUS_KM = 3;

const PAGE_SIZE = 20;

const FALLBACK_SNAPSHOT_DATE = '2027.01.01';

const RECENT_SEARCH_KEY = 'rdf_recent_searches';
const MAX_RECENT_SEARCHES = 5;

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

const EMPTY_HOSPITALS: Hospital[] = [];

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
    const container = document.querySelector('dialog[open]') ?? document.body;
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    container.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    container.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

function isContainerScrollMode(el: HTMLElement | null): boolean {
  if (!el) return false;
  const overflowY = window.getComputedStyle(el).overflowY;
  return overflowY === 'auto' || overflowY === 'scroll';
}

function getInitialDeepLinkHospitalId(): string | null {
  if (typeof window === 'undefined') return null;
  return new URLSearchParams(window.location.search).get('hospital');
}

interface InitialUrlState {
  searchQuery: string;
  radiusKm: number;
  sortOption: SortOption;
  viewMode: ViewMode;
}

function getInitialUrlState(): InitialUrlState {
  const defaults: InitialUrlState = {
    searchQuery: '',
    radiusKm: DEFAULT_RADIUS_KM,
    sortOption: 'distance',
    viewMode: 'list',
  };
  if (typeof window === 'undefined') return defaults;

  const params = new URLSearchParams(window.location.search);
  const q = params.get('q');
  const searchQuery = q ? q.slice(0, 50) : defaults.searchQuery;

  const radiusParam = params.get('radius');
  const parsedRadius = radiusParam !== null ? Number(radiusParam) : Number.NaN;
  const radiusKm =
    Number.isInteger(parsedRadius) && parsedRadius >= 1 && parsedRadius <= 50
      ? parsedRadius
      : defaults.radiusKm;

  const sortParam = params.get('sort');
  const sortOption: SortOption =
    sortParam === 'distance' || sortParam === 'specialist' || sortParam === 'name'
      ? sortParam
      : sortParam === 'specialists'
        ? 'specialist'
        : defaults.sortOption;

  const viewParam = params.get('view');
  const viewMode: ViewMode =
    viewParam === 'map' || viewParam === 'list' ? viewParam : defaults.viewMode;

  return { searchQuery, radiusKm, sortOption, viewMode };
}

export function App() {
  const isDesktop = useIsDesktop();
  const isMobileViewport = !isDesktop;
  const { themePreference, setThemePreference } = useTheme();
  const {
    toastMessage,
    toastAction,
    toastKey,
    showToast,
    dismissToast,
    pauseToast,
    resumeToast,
    handleToastAction,
  } = useToast();
  const listScrollRef = useRef<HTMLDivElement>(null);
  const listSectionRef = useRef<HTMLElement>(null);
  const manualLatInputRef = useRef<HTMLInputElement>(null);

  const [initialDeepLinkId] = useState<string | null>(getInitialDeepLinkHospitalId);
  const [initialUrlState] = useState<InitialUrlState>(getInitialUrlState);
  const initialRadiusRef = useRef<number>(initialUrlState.radiusKm);
  const [fallbackHospitals, setFallbackHospitals] = useState<Hospital[]>([]);
  const [searchQuery, setSearchQuery] = useState(initialUrlState.searchQuery);
  // 입력값 자체는 즉시 반영하되, 무거운 전국 필터링은 deferred 값으로 수행합니다.
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [recentSearches, setRecentSearches] = useState<string[]>(loadRecentSearches);
  const [sortOption, setSortOption] = useState<SortOption>(initialUrlState.sortOption);
  const [viewMode, setViewMode] = useState<ViewMode>(initialUrlState.viewMode);

  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState<boolean>(false);

  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number }>(DEFAULT_COORDS);
  const [locationName, setLocationName] = useState<string>('위치 찾는 중...');
  const [isLocating, setIsLocating] = useState<boolean>(true);
  const [hasLocationFix, setHasLocationFix] = useState<boolean>(false);
  const [locationDenied, setLocationDenied] = useState<boolean>(false);
  const [manualLatInput, setManualLatInput] = useState<string>('');
  const [manualLngInput, setManualLngInput] = useState<string>('');
  const [manualCoordError, setManualCoordError] = useState<string | null>(null);
  const [isManualLocationOpen, setIsManualLocationOpen] = useState<boolean>(false);

  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [isLoadingHospitals, setIsLoadingHospitals] = useState<boolean>(true);
  const [hospitalLoadError, setHospitalLoadError] = useState<string | null>(null);
  const [dataUpdatedAt, setDataUpdatedAt] = useState<string | null>(null);
  const [isFallbackData, setIsFallbackData] = useState<boolean>(false);
  const [radiusKm, setRadiusKm] = useState<number>(initialUrlState.radiusKm);
  const [showScrollHint, setShowScrollHint] = useState<boolean>(false);

  const desktopMapRef = useRef<InteractiveMapHandle | null>(null);
  const mobileMapRef = useRef<InteractiveMapHandle | null>(null);
  const handleHighlightHospital = useCallback((id: string | null) => {
    desktopMapRef.current?.setHighlightedHospital(id);
    mobileMapRef.current?.setHighlightedHospital(id);
  }, []);

  const focusSearchInput = useCallback(() => {
    window.requestAnimationFrame(() => {
      document.querySelector<HTMLInputElement>('.search-glass-input')?.focus();
    });
  }, []);

  const focusListSection = useCallback(() => {
    window.requestAnimationFrame(() => {
      listSectionRef.current?.focus({ preventScroll: true });
    });
  }, []);

  const requestIdRef = useRef<number>(0);
  const primaryAbortControllerRef = useRef<AbortController | null>(null);
  const regionAbortControllerRef = useRef<AbortController | null>(null);
  const fetchedRegionKeysRef = useRef<Set<string>>(new Set());
  const locationRequestIdRef = useRef<number>(0);
  const locationRequestPendingRef = useRef<boolean>(false);
  const hasLocationFixRef = useRef<boolean>(false);
  const hospitalCountRef = useRef<number>(0);
  const hospitalLoadErrorRef = useRef<string | null>(null);
  const modalHistoryPushedRef = useRef<boolean>(false);
  const detailTriggerRef = useRef<HTMLElement | null>(null);
  const listScrollYRef = useRef<number>(0);

  useEffect(() => {
    hospitalCountRef.current = hospitals.length;
    hospitalLoadErrorRef.current = hospitalLoadError;
  }, [hospitals.length, hospitalLoadError]);

  const startPrimaryRequest = useCallback(() => {
    primaryAbortControllerRef.current?.abort();
    const controller = new AbortController();
    primaryAbortControllerRef.current = controller;
    const reqId = ++requestIdRef.current;
    return { controller, reqId };
  }, []);

  const updateScrollHint = useCallback(() => {
    const el = listScrollRef.current;
    if (isContainerScrollMode(el) && el) {
      setShowScrollHint(el.scrollHeight - el.scrollTop - el.clientHeight > 16);
      return;
    }
    if (viewMode === 'map') {
      setShowScrollHint(false);
      return;
    }
    const doc = document.documentElement;
    setShowScrollHint(doc.scrollHeight - window.scrollY - window.innerHeight > 16);
  }, [viewMode]);

  const handleScrollHintClick = useCallback(() => {
    const behavior: ScrollBehavior =
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false) ? 'auto' : 'smooth';
    const el = listScrollRef.current;
    if (isContainerScrollMode(el) && el) {
      el.scrollBy({ top: Math.max(160, Math.round(el.clientHeight * 0.72)), behavior });
      return;
    }
    window.scrollBy({ top: Math.max(160, Math.round(window.innerHeight * 0.72)), behavior });
  }, []);

  // 리스트 영역이나 뷰포트 크기가 바뀌면 스크롤 안내 노출 여부를 다시 계산합니다.
  useEffect(() => {
    const el = listScrollRef.current;
    updateScrollHint();
    const observer = new ResizeObserver(updateScrollHint);
    if (el) observer.observe(el);
    window.addEventListener('resize', updateScrollHint);
    window.addEventListener('scroll', updateScrollHint, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateScrollHint);
      window.removeEventListener('scroll', updateScrollHint);
    };
  }, [updateScrollHint]);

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

  // 검색/필터/보기 상태를 URL 쿼리와 동기화합니다. 기본값은 생략하고 hospital 딥링크는 유지합니다.
  useEffect(() => {
    const url = new URL(window.location.href);
    const params = url.searchParams;

    if (searchQuery.trim()) params.set('q', searchQuery);
    else params.delete('q');

    if (radiusKm !== DEFAULT_RADIUS_KM) params.set('radius', String(radiusKm));
    else params.delete('radius');

    if (sortOption !== 'distance') params.set('sort', sortOption);
    else params.delete('sort');

    if (viewMode !== 'list') params.set('view', viewMode);
    else params.delete('view');

    const nextSearch = params.toString();
    const nextUrl = `${url.pathname}${nextSearch ? `?${nextSearch}` : ''}${url.hash}`;
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (nextUrl !== currentUrl) {
      window.history.replaceState(window.history.state, '', nextUrl);
    }
  }, [searchQuery, radiusKm, sortOption, viewMode]);

  // 전국 검색/딥링크가 필요한 경우에만 폴백 데이터를 불러옵니다.
  const fallbackLoadRequestedRef = useRef<boolean>(false);
  useEffect(() => {
    const needsFallback =
      Boolean(initialDeepLinkId) ||
      deferredSearchQuery.trim().length > 0;
    if (!needsFallback || fallbackLoadRequestedRef.current) return;
    fallbackLoadRequestedRef.current = true;

    let isMounted = true;
    void loadFallbackHospitals().then((list) => {
      if (isMounted) setFallbackHospitals(list);
    });
    return () => {
      isMounted = false;
    };
  }, [initialDeepLinkId, deferredSearchQuery]);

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

  // 비동기 심평원 병원 목록 조회 (이전 요청 취소 및 최신 요청만 반영하여 레이스 컨디션 방지)
  const loadHospitals = useCallback(
    async (lat: number, lng: number, rKm: number) => {
      const { controller, reqId } = startPrimaryRequest();
      setIsLoadingHospitals(true);
      setHospitalLoadError(null);
      try {
        const result = await fetchNearbyDermatologists(lat, lng, rKm * 1000, controller.signal);
        if (reqId === requestIdRef.current) {
          fetchedRegionKeysRef.current.clear();
          setHospitals(result.hospitals);
          applyFetchMeta(result);
        }
      } catch (err) {
        if (isAbortError(err)) return;
        console.error('[HIRA] Failed to fetch hospitals:', err);
        if (reqId === requestIdRef.current) {
          fetchedRegionKeysRef.current.clear();
          setHospitals([]);
          setHospitalLoadError('병원 목록을 불러오지 못했습니다.');
        }
      } finally {
        if (primaryAbortControllerRef.current === controller) {
          primaryAbortControllerRef.current = null;
        }
        if (reqId === requestIdRef.current) {
          setIsLoadingHospitals(false);
        }
      }
    },
    [applyFetchMeta, startPrimaryRequest]
  );

  // 앱 진입 시 초기 데이터 및 GPS 위치 로드
  useEffect(() => {
    let isMounted = true;

    const { controller: initialController, reqId: initialReqId } = startPrimaryRequest();
    fetchNearbyDermatologists(
      DEFAULT_COORDS.lat,
      DEFAULT_COORDS.lng,
      initialRadiusRef.current * 1000,
      initialController.signal
    )
      .then((result) => {
        if (!isMounted || initialReqId !== requestIdRef.current) return;
        fetchedRegionKeysRef.current.clear();
        setHospitals(result.hospitals);
        applyFetchMeta(result);
        setIsLoadingHospitals(false);
      })
      .catch((err) => {
        if (isAbortError(err)) return;
        if (isMounted && initialReqId === requestIdRef.current) {
          setIsLoadingHospitals(false);
          setHospitalLoadError('병원 목록을 불러오지 못했습니다.');
        }
      })
      .finally(() => {
        if (primaryAbortControllerRef.current === initialController) {
          primaryAbortControllerRef.current = null;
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
        primaryAbortControllerRef.current?.abort();
        primaryAbortControllerRef.current = null;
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
        const { controller: gpsController, reqId: gpsReqId } = startPrimaryRequest();
        setUserCoords({ lat: latitude, lng: longitude });

        const namePromise = reverseGeocode(latitude, longitude);
        try {
          const [resolvedName, result] = await Promise.all([
            namePromise,
            fetchNearbyDermatologists(
              latitude,
              longitude,
              initialRadiusRef.current * 1000,
              gpsController.signal
            ),
          ]);
          if (!isMounted || locationRequestId !== locationRequestIdRef.current) return;
          setLocationName(resolvedName);

          if (gpsReqId === requestIdRef.current) {
            fetchedRegionKeysRef.current.clear();
            setHospitals(result.hospitals);
            applyFetchMeta(result);
            setIsLoadingHospitals(false);
          }
        } catch (error) {
          if (isAbortError(error)) {
            if (isMounted && locationRequestId === locationRequestIdRef.current) {
              setLocationName(await namePromise);
            }
            return;
          }
          console.error('[HIRA] Failed to fetch GPS-centered hospitals:', error);
          if (!isMounted || locationRequestId !== locationRequestIdRef.current) return;
          setLocationName(await namePromise);
          if (gpsReqId === requestIdRef.current) {
            setIsLoadingHospitals(false);
            setHospitalLoadError('병원 목록을 불러오지 못했습니다.');
          }
        } finally {
          if (primaryAbortControllerRef.current === gpsController) {
            primaryAbortControllerRef.current = null;
          }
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
      primaryAbortControllerRef.current?.abort();
      primaryAbortControllerRef.current = null;
      locationRequestIdRef.current += 1;
      locationRequestPendingRef.current = false;
    };
  }, [applyFetchMeta, showToast, startPrimaryRequest]);

  // 수동 GPS 재측정
  const handleRefreshLocation = useCallback(() => {
    runLocationRefresh({
      geolocation: navigator.geolocation,
      locationRequestIdRef,
      locationRequestPendingRef,
      hasLocationFixRef,
      userCoords,
      radiusKm,
      reverseGeocode,
      loadHospitals,
      shouldReloadHospitalsOnError: () =>
        shouldReloadHospitalsOnLocationError(
          hospitalCountRef.current,
          hospitalLoadErrorRef.current
        ),
      setIsLocating,
      setLocationName,
      setHasLocationFix,
      setLocationDenied,
      setUserCoords,
      showToast,
    });
  }, [loadHospitals, radiusKm, showToast, userCoords]);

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
    fetchedRegionKeysRef.current.clear();
    setHospitalLoadError(null);
    loadHospitals(userCoords.lat, userCoords.lng, radiusKm);
    focusListSection();
  }, [focusListSection, loadHospitals, radiusKm, userCoords.lat, userCoords.lng]);

  // 위치 권한 거부/수동 입력 시 좌표 검증 후 적용
  const handleApplyManualCoords = useCallback(() => {
    const rawLat = manualLatInput.trim();
    const rawLng = manualLngInput.trim();
    const lat = Number(rawLat);
    const lng = Number(rawLng);
    if (
      !rawLat ||
      !rawLng ||
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < 33 ||
      lat > 39 ||
      lng < 124 ||
      lng > 132
    ) {
      setManualCoordError('유효한 한국 내 좌표(위도 33~39, 경도 124~132)를 입력해 주세요.');
      return;
    }
    setManualCoordError(null);
    setLocationDenied(false);
    setIsManualLocationOpen(false);
    setUserCoords({ lat, lng });
    setHasLocationFix(true);
    void reverseGeocode(lat, lng).then((name) => {
      setLocationName(name);
    });
    loadHospitals(lat, lng, radiusKm);
    setManualLatInput('');
    setManualLngInput('');
  }, [loadHospitals, manualLatInput, manualLngInput, radiusKm]);

  // 검색어에서 지역명 감지 시 해당 지역 심평원 데이터 병합 (이미 불러온 지역은 중복 요청 생략)
  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) return;

    const matchedRegion = getRegionCoords(q);
    if (!matchedRegion) return;

    const regionKey = `${matchedRegion.lat},${matchedRegion.lng},10000`;
    if (fetchedRegionKeysRef.current.has(regionKey)) return;

    let isMounted = true;
    const controller = new AbortController();
    regionAbortControllerRef.current?.abort();
    regionAbortControllerRef.current = controller;

    const timer = window.setTimeout(async () => {
      if (!isMounted || fetchedRegionKeysRef.current.has(regionKey)) return;

      const shouldShowLoading = hospitalCountRef.current === 0;
      if (shouldShowLoading) {
        setIsLoadingHospitals(true);
      }

      try {
        const result = await fetchNearbyDermatologists(
          matchedRegion.lat,
          matchedRegion.lng,
          10000,
          controller.signal
        );
        if (!isMounted) return;

        if (result.source !== 'fallback') {
          fetchedRegionKeysRef.current.add(regionKey);
        }

        applyFetchMeta(result);
        setHospitals((prev) => {
          const map = new Map<string, Hospital>();
          for (const h of prev) map.set(h.id, h);
          for (const h of result.hospitals) map.set(h.id, h);
          return Array.from(map.values());
        });
      } catch (err) {
        if (isAbortError(err)) return;
        console.error('[지역 검색 오류]', err);
      } finally {
        if (regionAbortControllerRef.current === controller) {
          regionAbortControllerRef.current = null;
        }
        if (shouldShowLoading && !primaryAbortControllerRef.current) {
          setIsLoadingHospitals(false);
        }
      }
    }, 300);

    return () => {
      isMounted = false;
      window.clearTimeout(timer);
      controller.abort();
      if (regionAbortControllerRef.current === controller) {
        regionAbortControllerRef.current = null;
      }
    };
  }, [applyFetchMeta, searchQuery]);

  // 브라우저 뒤로가기(popstate)로 상세 모달 닫기
  useEffect(() => {
    const handlePopState = () => {
      if (modalHistoryPushedRef.current) {
        modalHistoryPushedRef.current = false;
        dismissToast();
        setIsDetailOpen(false);
        const trigger = detailTriggerRef.current;
        if (trigger) {
          window.requestAnimationFrame(() => {
            if (
              document.contains(trigger) &&
              document.activeElement !== trigger &&
              (document.activeElement === document.body ||
                document.activeElement === document.documentElement ||
                document.activeElement?.id === 'main-content')
            ) {
              trigger.focus({ preventScroll: true });
            }
          });
        }
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [dismissToast]);

  const handleSelectHospital = useCallback((hosp: Hospital) => {
    detailTriggerRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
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

  // 목록 ↔ 지도 전환 시 목록 컨테이너 또는 문서 스크롤 위치를 저장/복원합니다.
  const handleViewModeChange = useCallback(
    (mode: ViewMode) => {
      if (mode === 'map' && viewMode === 'list') {
        const el = listScrollRef.current;
        listScrollYRef.current = isContainerScrollMode(el) && el ? el.scrollTop : window.scrollY;
      }
      setViewMode(mode);
      if (mode === 'list' && viewMode === 'map') {
        window.requestAnimationFrame(() => {
          const el = listScrollRef.current;
          if (isContainerScrollMode(el) && el) {
            el.scrollTop = listScrollYRef.current;
          } else {
            window.scrollTo({ top: listScrollYRef.current, behavior: 'auto' });
          }
        });
      }
    },
    [viewMode]
  );

  const handleCloseDetail = useCallback(() => {
    dismissToast();
    setIsDetailOpen(false);
    modalHistoryPushedRef.current = false;
    const url = new URL(window.location.href);
    if (url.searchParams.has('hospital')) {
      url.searchParams.delete('hospital');
      window.history.replaceState(null, '', url.toString());
    }
  }, [dismissToast]);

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

  // 폴백/실시간 병원 데이터는 로드·갱신 시점에 한 번만 소문자 검색 텍스트로 인덱싱합니다.
  const indexedFallbackHospitals = useMemo(
    () => indexHospitals(fallbackHospitals),
    [fallbackHospitals]
  );

  const indexedHospitals = useMemo(() => indexHospitals(hospitals), [hospitals]);

  // 폴백 데이터 위에 실시간 주변 병원을 id 기준으로 병합합니다.
  const mergedIndexedHospitals = useMemo(
    () => mergeIndexedHospitals(indexedFallbackHospitals, indexedHospitals),
    [indexedFallbackHospitals, indexedHospitals]
  );

  const searchTokens = useMemo(
    () => tokenizeSearchQuery(deferredSearchQuery),
    [deferredSearchQuery]
  );
  const hasActiveSearch = searchTokens.length > 0;

  // 검색어가 비어 있을 때만 현재 위치 기준 반경 내 주변 병원을 계산합니다.
  const nearbyHospitals = useMemo(() => {
    if (hasActiveSearch) return EMPTY_HOSPITALS;
    return filterNearbyHospitals(hospitals, userCoords, radiusKm);
  }, [hasActiveSearch, hospitals, userCoords, radiusKm]);

  // 활성 검색 시 radiusKm 변경과 무관하게 사전 인덱싱 목록을 먼저 필터링하고 매칭된 병원만 거리를 계산합니다.
  const searchedHospitals = useMemo(() => {
    if (!hasActiveSearch) return EMPTY_HOSPITALS;
    return searchIndexedHospitals(mergedIndexedHospitals, searchTokens, userCoords);
  }, [hasActiveSearch, mergedIndexedHospitals, searchTokens, userCoords]);

  const unsortedFilteredHospitals = hasActiveSearch ? searchedHospitals : nearbyHospitals;

  // 정렬 옵션 변경 시 이미 필터링된 목록만 재정렬합니다.
  const filteredHospitals = useMemo(
    () => sortHospitals(unsortedFilteredHospitals, sortOption),
    [unsortedFilteredHospitals, sortOption]
  );

  // 검색 조건이 바뀌면 페이지네이션과 목록 스크롤을 초기화합니다.
  const criteriaKey = `${deferredSearchQuery}|${sortOption}|${radiusKm}|${userCoords.lat},${userCoords.lng}`;
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [prevCriteriaKey, setPrevCriteriaKey] = useState(criteriaKey);
  if (prevCriteriaKey !== criteriaKey) {
    setPrevCriteriaKey(criteriaKey);
    setVisibleCount(PAGE_SIZE);
  }
  useEffect(() => {
    const el = listScrollRef.current;
    if (isContainerScrollMode(el) && el) {
      el.scrollTo({ top: 0 });
    } else {
      window.scrollTo({ top: 0 });
    }
  }, [criteriaKey]);
  const visibleHospitals = filteredHospitals.slice(0, visibleCount);
  const nextRadius = [5, 10, 20, 50].find((r) => r > radiusKm) ?? null;

  const handleLoadMore = useCallback(() => {
    const firstNewHospital = filteredHospitals[visibleCount];
    setVisibleCount((prev) => prev + PAGE_SIZE);
    if (!firstNewHospital) return;
    window.requestAnimationFrame(() => {
      const card = document.getElementById(`hospital-card-${firstNewHospital.id}`);
      const nameButton = card?.querySelector<HTMLButtonElement>('.hospital-name-btn');
      (nameButton ?? card)?.focus({ preventScroll: true });
    });
  }, [filteredHospitals, visibleCount]);

  // 목록 내용이나 로딩 상태가 바뀐 뒤(폰트·카드 렌더 포함) 스크롤 안내를 갱신합니다.
  useEffect(() => {
    updateScrollHint();
    const timer = window.setTimeout(updateScrollHint, 250);
    return () => window.clearTimeout(timer);
  }, [updateScrollHint, visibleHospitals.length, filteredHospitals.length, isLoadingHospitals, hospitalLoadError, viewMode]);

  const toastNode = (
    <Toast
      message={toastMessage}
      action={toastAction}
      toastKey={toastKey}
      onAction={handleToastAction}
      onDismiss={dismissToast}
      onPause={pauseToast}
      onResume={resumeToast}
    />
  );

  return (
    <>
      <AmbientBackground />

      <div className="app-shell">
        <div className="app-container" inert={isDetailOpen}>
          <a href="#main-content" className="skip-link">
            본문으로 바로가기
          </a>
          <Header
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            recentSearches={recentSearches}
            onClearRecentSearches={handleClearRecentSearches}
            locationName={locationName}
            isLocating={isLocating}
            onRefreshLocation={handleRefreshLocation}
            viewMode={viewMode}
            onViewModeChange={handleViewModeChange}
            themePreference={themePreference}
            onThemePreferenceChange={setThemePreference}
          />

          <main id="main-content" tabIndex={-1} className={`workspace-grid is-view-${viewMode}`}>
            <section
              ref={listSectionRef}
              tabIndex={-1}
              className="list-column"
              aria-label="피부과 전문의 병원 목록"
            >
              <FilterBar
                resultCount={filteredHospitals.length}
                searchQuery={searchQuery}
                radiusKm={radiusKm}
                onSelectRadius={handleSelectRadius}
                sortOption={sortOption}
                onSelectSort={setSortOption}
                isLoading={isLoadingHospitals}
              />

              {/* 모바일 지도 패널: 목록과 분리되어 화면을 채우고, 선택 병원 미리보기를 하단에 표시합니다. */}
              {isMobileViewport && viewMode === 'map' && (
                <div
                  id="panel-map"
                  role="tabpanel"
                  aria-labelledby="tab-map"
                  className="map-column is-mobile-visible mobile-map-panel"
                >
                  <div className="map-sticky-inner">
                    <Suspense fallback={<MapPlaceholder />}>
                      <InteractiveMap
                        ref={mobileMapRef}
                        hospitals={filteredHospitals}
                        selectedHospital={selectedHospital}
                        onSelectHospital={handleSelectHospitalOnMobileMap}
                        userCoords={userCoords}
                        focusCoords={mapFocusCoords}
                        locationName={locationName}
                      />
                    </Suspense>
                  </div>
                  <div className="mobile-map-sheet-region" aria-live="polite" aria-atomic="true">
                    {selectedHospital && (
                      <div className="glass-panel-strong mobile-map-sheet">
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
                </div>
              )}

              <div className="list-scroll-shell">
                <div
                  id="panel-list"
                  ref={listScrollRef}
                  className="list-scroll-area"
                  hidden={!isDesktop && viewMode === 'map'}
                  role={isMobileViewport ? 'tabpanel' : undefined}
                  aria-labelledby={isMobileViewport ? 'tab-list' : undefined}
                  tabIndex={isMobileViewport ? 0 : undefined}
                  onScroll={updateScrollHint}
                >
              {/* 실시간 심평원 연결 지연 시 내장 데이터 사용 안내 */}
              {isFallbackData && (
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

              {/* 위치 미확정/권한 거부 또는 사용자가 직접 열었을 때만 기준 좌표와 수동 입력을 안내합니다. */}
              {((!hasLocationFix && !isLocating) || isManualLocationOpen) && (
                <div className="glass-panel data-notice location-notice" role="status">
                  <span className="data-notice-text">
                    {locationDenied
                      ? '위치 권한이 없어 서울 중구 기준으로 거리를 표시합니다. 위치를 허용하면 내 주변 순서로 자동 정렬됩니다.'
                      : hasLocationFix
                        ? '수동 좌표를 입력해 기준 위치를 변경할 수 있습니다.'
                        : '위치가 아직 설정되지 않아 서울 중구 기준으로 거리를 표시합니다. 위치 재설정 또는 지역명 검색을 이용해 보세요.'}
                  </span>
                  <button
                    type="button"
                    className="glass-btn-primary data-notice-retry"
                    onClick={handleRefreshLocation}
                  >
                    위치 재설정
                  </button>
                  {!locationDenied && (
                    <button
                      type="button"
                      className="glass-btn"
                      onClick={() => {
                        const willOpen = !isManualLocationOpen;
                        setIsManualLocationOpen(willOpen);
                        setManualCoordError(null);
                        if (willOpen) {
                          window.requestAnimationFrame(() => {
                            manualLatInputRef.current?.focus();
                          });
                        }
                      }}
                    >
                      {isManualLocationOpen ? '수동 위치 닫기' : '수동 위치 입력'}
                    </button>
                  )}
                  {(locationDenied || isManualLocationOpen) && (
                    <>
                      <div className="manual-coord-form">
                        <label htmlFor="manual-lat" className="sr-only">
                          위도
                        </label>
                        <input
                          ref={manualLatInputRef}
                          id="manual-lat"
                          type="number"
                          step="0.0001"
                          inputMode="decimal"
                          placeholder="위도(예: 37.5665)"
                          aria-label="수동 위치 위도"
                          aria-invalid={Boolean(manualCoordError)}
                          aria-describedby={manualCoordError ? 'manual-coord-error' : undefined}
                          value={manualLatInput}
                          onChange={(e) => {
                            setManualLatInput(e.target.value);
                            if (manualCoordError) setManualCoordError(null);
                          }}
                          className="manual-coord-input"
                        />
                        <label htmlFor="manual-lng" className="sr-only">
                          경도
                        </label>
                        <input
                          id="manual-lng"
                          type="number"
                          step="0.0001"
                          inputMode="decimal"
                          placeholder="경도(예: 126.978)"
                          aria-label="수동 위치 경도"
                          aria-invalid={Boolean(manualCoordError)}
                          aria-describedby={manualCoordError ? 'manual-coord-error' : undefined}
                          value={manualLngInput}
                          onChange={(e) => {
                            setManualLngInput(e.target.value);
                            if (manualCoordError) setManualCoordError(null);
                          }}
                          className="manual-coord-input"
                        />
                        <button
                          type="button"
                          className="glass-btn-primary"
                          onClick={handleApplyManualCoords}
                          aria-label="수동 위치 적용"
                        >
                          적용
                        </button>
                      </div>
                      {manualCoordError && (
                        <p id="manual-coord-error" className="manual-coord-error" role="alert">
                          {manualCoordError}
                        </p>
                      )}
                    </>
                  )}
                </div>
              )}
              <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
                {isLoadingHospitals ? '병원 목록을 불러오는 중입니다.' : ''}
              </div>
              {isLoadingHospitals ? (
                <div className="hospital-list" aria-busy="true" aria-label="병원 목록 불러오는 중">
                  <HospitalCardSkeleton />
                  <HospitalCardSkeleton />
                  <HospitalCardSkeleton />
                </div>
              ) : hospitalLoadError ? (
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
                  {searchQuery.trim() ? (
                    <>
                      <h2 className="state-card-title">
                        '{searchQuery.trim()}' 검색 결과가 없습니다
                      </h2>
                      <p className="state-card-body">
                        일치하는 피부과 전문의 병원을 찾을 수 없습니다.
                        <br />
                        다른 병원명이나 지역명(예: 강남, 분당, 서초, 부산 해운대 등)을 입력해 보세요.
                        <br />
                        오타 없이 병원명 전체 또는 지역명+피부과 조합으로 다시 검색해 보세요.
                      </p>
                      <button
                        type="button"
                        className="glass-btn-primary"
                        onClick={() => {
                          setSearchQuery('');
                          focusSearchInput();
                        }}
                      >
                        검색어 초기화
                      </button>
                      <br />
                      <button
                        type="button"
                        className="glass-btn"
                        onClick={() => {
                          setSearchQuery('');
                          handleSelectRadius(50);
                          focusListSection();
                        }}
                      >
                        전국(50km)으로 넓혀 다시 검색
                      </button>
                    </>
                  ) : (
                    <>
                      <h2 className="state-card-title">
                        반경 {radiusKm}km 내 전문의 병원이 없습니다
                      </h2>
                      <p className="state-card-body">
                        {nextRadius !== null
                          ? `상단 검색 반경(${radiusKm}km)을 넓히거나 지역명으로 검색해 보세요.`
                          : '현재 반경이 최대(50km)입니다. 수동 위치를 입력하거나 기본 반경으로 되돌려 다시 검색해 보세요.'}
                      </p>
                      {nextRadius !== null ? (
                        <button
                          type="button"
                          className="glass-btn-primary"
                          onClick={() => {
                            handleSelectRadius(nextRadius);
                            focusListSection();
                          }}
                        >
                          반경 {nextRadius}km로 넓히기
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="glass-btn-primary"
                            onClick={() => {
                              setIsManualLocationOpen(true);
                              setManualCoordError(null);
                              window.requestAnimationFrame(() => {
                                manualLatInputRef.current?.focus();
                              });
                            }}
                          >
                            수동 위치 입력
                          </button>
                          <br />
                          <button
                            type="button"
                            className="glass-btn"
                            onClick={() => {
                              handleSelectRadius(DEFAULT_RADIUS_KM);
                              focusListSection();
                            }}
                          >
                            기본 반경({DEFAULT_RADIUS_KM}km)으로 되돌리기
                          </button>
                        </>
                      )}
                    </>
                  )}
                </div>
              ) : (
                <ul className="hospital-list">
                  {visibleHospitals.map((hospital) => (
                    <li
                      key={hospital.id}
                      id={`hospital-card-${hospital.id}`}
                      onMouseEnter={() => handleHighlightHospital(hospital.id)}
                      onMouseLeave={() => handleHighlightHospital(null)}
                      onFocus={() => handleHighlightHospital(hospital.id)}
                      onBlur={(e) => {
                        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                          handleHighlightHospital(null);
                        }
                      }}
                    >
                      <HospitalCard
                        hospital={hospital}
                        isSelected={selectedHospital?.id === hospital.id}
                        onSelect={handleSelectHospital}
                      />
                    </li>
                  ))}
                </ul>
              )}
              {filteredHospitals.length > visibleCount && (
                <button
                  type="button"
                  className="glass-btn load-more-btn"
                  onClick={handleLoadMore}
                >
                  병원 더 보기 ({filteredHospitals.length - visibleCount}곳 남음)
                </button>
              )}
                </div>
                {showScrollHint && (
                  <>
                    <div className="list-scroll-fade" aria-hidden="true" />
                    <button
                      type="button"
                      className="scroll-hint"
                      onClick={handleScrollHintClick}
                    >
                      <span>스크롤해서 더 보기</span>
                      <ChevronDownIcon size={13} />
                    </button>
                  </>
                )}
              </div>
            </section>

            {/* 데스크톱 스플릿 우측 지도 패널 */}
            {isDesktop && (
              <aside className="map-column" aria-label="주변 피부과 지도">
                <div className="map-sticky-inner">
                  <Suspense fallback={<MapPlaceholder />}>
                    <InteractiveMap
                      ref={desktopMapRef}
                      hospitals={filteredHospitals}
                      selectedHospital={selectedHospital}
                      onSelectHospital={handleSelectHospital}
                      userCoords={userCoords}
                      focusCoords={mapFocusCoords}
                      locationName={locationName}
                    />
                  </Suspense>
                </div>
              </aside>
            )}
          </main>

          <footer className="app-footer">
            <div className="glass-panel footer-glass-box">
              <div className="footer-copy">
                <p className="footer-lead">건강보험심사평가원 공공데이터 기반</p>
                <p className="footer-sub">· 의료법 제56조 준수 (비영리·광고 수수료 없음)</p>
              </div>
              <p className="footer-data-meta">
                {(() => {
                  const formattedDateTime = formatUpdatedDateTimeKst(dataUpdatedAt);
                  if (formattedDateTime) {
                    return `심평원 실시간 캐시 · ${formattedDateTime} (KST)`;
                  }
                  if (isFallbackData) {
                    return `내장 데이터 (${FALLBACK_SNAPSHOT_DATE} 기준)`;
                  }
                  return '갱신 정보 확인 중...';
                })()}
              </p>
            </div>
          </footer>
        </div>

        {!isDetailOpen && toastNode}

        {isDetailOpen && selectedHospital && (
          <Suspense fallback={null}>
            <HospitalDetailModal
              hospital={selectedHospital}
              onCopyAddress={handleCopyAddress}
              onShareHospital={handleShareHospital}
              onClose={handleCloseDetail}
              toast={toastNode}
              triggerRef={detailTriggerRef}
            />
          </Suspense>
        )}
      </div>
    </>
  );
}

export default App;
