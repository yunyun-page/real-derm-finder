export interface LocationCoords {
  lat: number;
  lng: number;
}

export interface MutableRef<T> {
  current: T;
}

export interface GeolocationLike {
  getCurrentPosition: (
    successCallback: PositionCallback,
    errorCallback?: PositionErrorCallback | null,
    options?: PositionOptions
  ) => void;
}

export interface RunLocationRefreshOptions {
  geolocation: GeolocationLike | undefined;
  locationRequestIdRef: MutableRef<number>;
  locationRequestPendingRef: MutableRef<boolean>;
  hasLocationFixRef: MutableRef<boolean>;
  userCoords: LocationCoords;
  radiusKm: number;
  reverseGeocode: (lat: number, lng: number) => Promise<string>;
  loadHospitals: (lat: number, lng: number, radiusKm: number) => Promise<void> | void;
  shouldReloadHospitalsOnError: () => boolean;
  setIsLocating: (isLocating: boolean) => void;
  setLocationName: (name: string) => void;
  setHasLocationFix: (hasFix: boolean) => void;
  setLocationDenied: (denied: boolean) => void;
  setUserCoords: (coords: LocationCoords) => void;
  showToast: (message: string) => void;
}

export function shouldReloadHospitalsOnLocationError(
  hospitalCount: number,
  hospitalLoadError: string | null
): boolean {
  return hospitalCount === 0 || hospitalLoadError !== null;
}

export function runLocationRefresh({
  geolocation,
  locationRequestIdRef,
  locationRequestPendingRef,
  hasLocationFixRef,
  userCoords,
  radiusKm,
  reverseGeocode,
  loadHospitals,
  shouldReloadHospitalsOnError,
  setIsLocating,
  setLocationName,
  setHasLocationFix,
  setLocationDenied,
  setUserCoords,
  showToast,
}: RunLocationRefreshOptions): void {
  if (!geolocation) {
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

  geolocation.getCurrentPosition(
    async (position) => {
      if (locationRequestId !== locationRequestIdRef.current) return;
      const { latitude, longitude } = position.coords;
      hasLocationFixRef.current = true;
      setHasLocationFix(true);
      setLocationDenied(false);
      setUserCoords({ lat: latitude, lng: longitude });
      void loadHospitals(latitude, longitude, radiusKm);

      try {
        const resolvedName = await reverseGeocode(latitude, longitude);
        if (locationRequestId !== locationRequestIdRef.current) return;
        setLocationName(resolvedName);
        setIsLocating(false);
        locationRequestPendingRef.current = false;
        showToast(`현재 위치 설정 완료 (${resolvedName})`);
      } catch {
        if (locationRequestId !== locationRequestIdRef.current) return;
        setIsLocating(false);
        locationRequestPendingRef.current = false;
      }
    },
    async (error) => {
      if (locationRequestId !== locationRequestIdRef.current) return;

      let errorMsg = '위치 정보를 가져오지 못했습니다.';
      if (error.code === error.PERMISSION_DENIED) {
        errorMsg = '위치 권한을 허용하시면 가까운 병원이 자동 정렬됩니다.';
        setLocationDenied(true);
      } else if (error.code === error.TIMEOUT) {
        errorMsg = '위치 응답 시간이 초과되었습니다.';
      }
      setIsLocating(false);
      locationRequestPendingRef.current = false;
      showToast(errorMsg);

      if (shouldReloadHospitalsOnError()) {
        void loadHospitals(userCoords.lat, userCoords.lng, radiusKm);
      }

      try {
        const fallbackName = await reverseGeocode(userCoords.lat, userCoords.lng);
        if (locationRequestId !== locationRequestIdRef.current) return;
        setLocationName(fallbackName);
      } catch {
        // Fallback label update is best-effort on geolocation error.
      }
    },
    {
      enableHighAccuracy: true,
      timeout: 7000,
      maximumAge: 0,
    }
  );
}
