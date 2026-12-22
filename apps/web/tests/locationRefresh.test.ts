import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  runLocationRefresh,
  shouldReloadHospitalsOnLocationError,
  type GeolocationLike,
  type LocationCoords,
} from '../src/utils/locationRefresh.ts';

function createDeferred<T>() {
  let resolve!: (value: T | PromiseLike<T>) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function createGeoError(code: number): GeolocationPositionError {
  return {
    code,
    message: 'geolocation error',
    PERMISSION_DENIED: 1,
    POSITION_UNAVAILABLE: 2,
    TIMEOUT: 3,
  };
}

function createHarness(overrides?: {
  geolocation?: GeolocationLike;
  userCoords?: LocationCoords;
  radiusKm?: number;
  reverseGeocode?: (lat: number, lng: number) => Promise<string>;
  hospitalCount?: number;
  hospitalLoadError?: string | null;
}) {
  const locationRequestIdRef = { current: 0 };
  const locationRequestPendingRef = { current: false };
  const hasLocationFixRef = { current: false };
  const loadHospitalsCalls: Array<{ lat: number; lng: number; radiusKm: number; ts: number }> = [];
  const toasts: string[] = [];
  const state = {
    isLocating: false,
    locationName: '서울 중구 근처',
    hasLocationFix: false,
    locationDenied: false,
    userCoords: overrides?.userCoords ?? { lat: 37.5665, lng: 126.978 },
    hospitalCount: overrides?.hospitalCount ?? 2,
    hospitalLoadError: overrides?.hospitalLoadError ?? null,
  };

  let successCallback: PositionCallback | null = null;
  let errorCallback: PositionErrorCallback | null | undefined = null;

  const defaultGeolocation: GeolocationLike = {
    getCurrentPosition(success, error) {
      successCallback = success;
      errorCallback = error;
    },
  };

  const triggerRefresh = () =>
    runLocationRefresh({
      geolocation: overrides?.geolocation ?? defaultGeolocation,
      locationRequestIdRef,
      locationRequestPendingRef,
      hasLocationFixRef,
      userCoords: state.userCoords,
      radiusKm: overrides?.radiusKm ?? 3,
      reverseGeocode: overrides?.reverseGeocode ?? (async () => '서울 강남구 역삼동 근처'),
      loadHospitals: (lat, lng, radiusKm) => {
        loadHospitalsCalls.push({ lat, lng, radiusKm, ts: performance.now() });
      },
      shouldReloadHospitalsOnError: () =>
        shouldReloadHospitalsOnLocationError(state.hospitalCount, state.hospitalLoadError),
      setIsLocating: (value) => {
        state.isLocating = value;
      },
      setLocationName: (value) => {
        state.locationName = value;
      },
      setHasLocationFix: (value) => {
        state.hasLocationFix = value;
      },
      setLocationDenied: (value) => {
        state.locationDenied = value;
      },
      setUserCoords: (coords) => {
        state.userCoords = coords;
      },
      showToast: (message) => {
        toasts.push(message);
      },
    });

  return {
    locationRequestIdRef,
    locationRequestPendingRef,
    hasLocationFixRef,
    loadHospitalsCalls,
    toasts,
    state,
    triggerRefresh,
    getSuccessCallback: () => {
      assert.ok(successCallback, 'expected geolocation success callback');
      return successCallback;
    },
    getErrorCallback: () => {
      assert.ok(errorCallback, 'expected geolocation error callback');
      return errorCallback;
    },
  };
}

describe('runLocationRefresh', () => {
  it('calls loadHospitals immediately on geolocation success without waiting for reverseGeocode', async () => {
    const geocodeDeferred = createDeferred<string>();
    const harness = createHarness({
      reverseGeocode: () => geocodeDeferred.promise,
    });

    harness.triggerRefresh();
    assert.equal(harness.state.isLocating, true);
    assert.equal(harness.locationRequestPendingRef.current, true);

    const callbackStart = performance.now();
    harness.getSuccessCallback()({
      coords: { latitude: 37.4979, longitude: 127.0276 },
    } as GeolocationPosition);

    assert.equal(harness.loadHospitalsCalls.length, 1);
    assert.deepEqual(
      {
        lat: harness.loadHospitalsCalls[0].lat,
        lng: harness.loadHospitalsCalls[0].lng,
        radiusKm: harness.loadHospitalsCalls[0].radiusKm,
      },
      { lat: 37.4979, lng: 127.0276, radiusKm: 3 }
    );
    assert.ok(
      harness.loadHospitalsCalls[0].ts - callbackStart < 10,
      'loadHospitals should start immediately without waiting on reverseGeocode'
    );
    assert.equal(harness.state.hasLocationFix, true);
    assert.equal(harness.hasLocationFixRef.current, true);
    assert.equal(harness.state.locationDenied, false);
    assert.deepEqual(harness.state.userCoords, { lat: 37.4979, lng: 127.0276 });
    assert.equal(harness.state.isLocating, true);
    assert.equal(harness.locationRequestPendingRef.current, true);

    geocodeDeferred.resolve('서울 강남구 역삼동 근처');
    await geocodeDeferred.promise;
    await Promise.resolve();

    assert.equal(harness.state.locationName, '서울 강남구 역삼동 근처');
    assert.equal(harness.state.isLocating, false);
    assert.equal(harness.locationRequestPendingRef.current, false);
    assert.equal(harness.toasts.at(-1), '현재 위치 설정 완료 (서울 강남구 역삼동 근처)');
  });

  it('ignores stale reverseGeocode completion on the success branch when a newer request supersedes it', async () => {
    const geocodeDeferred = createDeferred<string>();
    const harness = createHarness({
      reverseGeocode: () => geocodeDeferred.promise,
    });

    harness.triggerRefresh();
    harness.getSuccessCallback()({
      coords: { latitude: 37.4979, longitude: 127.0276 },
    } as GeolocationPosition);

    // Supersede the in-flight request before reverseGeocode settles.
    harness.locationRequestIdRef.current += 1;
    geocodeDeferred.resolve('오래된 위치 이름');
    await geocodeDeferred.promise;
    await Promise.resolve();

    assert.equal(harness.state.locationName, '서울 중구 근처');
    assert.equal(harness.state.isLocating, true);
    assert.equal(harness.locationRequestPendingRef.current, true);
    assert.deepEqual(harness.toasts, ['내 주변 GPS 위치를 찾는 중입니다...']);
  });

  it('skips loadHospitals on geolocation error when hospitals are already loaded with no error', async () => {
    const geocodeDeferred = createDeferred<string>();
    const harness = createHarness({
      reverseGeocode: () => geocodeDeferred.promise,
      hospitalCount: 5,
      hospitalLoadError: null,
    });

    harness.triggerRefresh();
    harness.getErrorCallback()(createGeoError(1));

    // Error state and toast are applied immediately before reverseGeocode settles.
    assert.equal(harness.state.locationDenied, true);
    assert.equal(harness.state.isLocating, false);
    assert.equal(harness.locationRequestPendingRef.current, false);
    assert.equal(
      harness.toasts.at(-1),
      '위치 권한을 허용하시면 가까운 병원이 자동 정렬됩니다.'
    );
    assert.equal(harness.loadHospitalsCalls.length, 0);

    geocodeDeferred.resolve('서울 중구·종로구 근처');
    await geocodeDeferred.promise;
    await Promise.resolve();

    assert.equal(harness.state.locationName, '서울 중구·종로구 근처');
    assert.equal(harness.loadHospitalsCalls.length, 0);
  });

  it('calls loadHospitals in parallel with reverseGeocode on geolocation error when hospitals are empty', async () => {
    const geocodeDeferred = createDeferred<string>();
    const harness = createHarness({
      reverseGeocode: () => geocodeDeferred.promise,
      hospitalCount: 0,
      hospitalLoadError: null,
    });

    harness.triggerRefresh();
    const callbackStart = performance.now();
    harness.getErrorCallback()(createGeoError(3));

    assert.equal(harness.toasts.at(-1), '위치 응답 시간이 초과되었습니다.');
    assert.equal(harness.loadHospitalsCalls.length, 1);
    assert.deepEqual(
      {
        lat: harness.loadHospitalsCalls[0].lat,
        lng: harness.loadHospitalsCalls[0].lng,
        radiusKm: harness.loadHospitalsCalls[0].radiusKm,
      },
      { lat: 37.5665, lng: 126.978, radiusKm: 3 }
    );
    assert.ok(
      harness.loadHospitalsCalls[0].ts - callbackStart < 10,
      'error recovery loadHospitals should start immediately without waiting for reverseGeocode'
    );

    geocodeDeferred.resolve('서울 중구·종로구 근처');
    await geocodeDeferred.promise;
    await Promise.resolve();
    assert.equal(harness.state.locationName, '서울 중구·종로구 근처');
  });

  it('calls loadHospitals in parallel with reverseGeocode on geolocation error when hospitalLoadError is set', async () => {
    const geocodeDeferred = createDeferred<string>();
    const harness = createHarness({
      reverseGeocode: () => geocodeDeferred.promise,
      hospitalCount: 3,
      hospitalLoadError: '병원 목록을 불러오지 못했습니다.',
    });

    harness.triggerRefresh();
    harness.getErrorCallback()(createGeoError(2));

    assert.equal(harness.toasts.at(-1), '위치 정보를 가져오지 못했습니다.');
    assert.equal(harness.loadHospitalsCalls.length, 1);

    geocodeDeferred.resolve('서울 중구·종로구 근처');
    await geocodeDeferred.promise;
    await Promise.resolve();
    assert.equal(harness.state.locationName, '서울 중구·종로구 근처');
  });

  it('ignores stale fallback reverseGeocode on geolocation error if a newer request starts', async () => {
    const geocodeDeferred = createDeferred<string>();
    const harness = createHarness({
      reverseGeocode: () => geocodeDeferred.promise,
      hospitalCount: 2,
      hospitalLoadError: null,
    });

    harness.triggerRefresh();
    harness.getErrorCallback()(createGeoError(3));

    harness.locationRequestIdRef.current += 1;
    geocodeDeferred.resolve('지연된 폴백 위치');
    await geocodeDeferred.promise;
    await Promise.resolve();

    assert.equal(harness.state.locationName, '서울 중구 근처');
  });
});
