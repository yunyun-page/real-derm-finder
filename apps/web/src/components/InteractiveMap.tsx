import { useCallback, useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './InteractiveMap.css';
import type { Hospital } from '@real-derm-finder/shared';
import { CrosshairIcon, MinusIcon, PlusIcon } from './icons';
import {
  applyImperativeHighlight,
  getPinZIndexOffset,
  relayoutBaseMarkers,
  type MarkerLayoutState,
  type PinAlign,
  type PinVariant,
} from '../utils/mapMarkerLayout';

const OSM_TILES =
  (typeof import.meta.env !== 'undefined' ? import.meta.env.VITE_OSM_TILE_URL : undefined) ||
  'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';



/** "움직임 줄이기" 설정 사용자는 지도 이동 애니메이션 없이 즉시 이동합니다. */
function shouldAnimateMap(): boolean {
  return !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface InteractiveMapHandle {
  setHighlightedHospital: (id: string | null) => void;
}

interface InteractiveMapProps {
  ref?: Ref<InteractiveMapHandle>;
  hospitals: Hospital[];
  selectedHospital: Hospital | null;
  onSelectHospital: (hosp: Hospital) => void;
  userCoords: { lat: number; lng: number };
  focusCoords: { lat: number; lng: number };
  locationName?: string;
}

function createPinIcon(name: string, variant: PinVariant, align: PinAlign): L.DivIcon {
  if (variant === 'compact') {
    return L.divIcon({
      className: 'derm-pin-wrapper derm-pin-wrapper--compact',
      html: '<div class="derm-pin-compact" aria-hidden="true"></div>',
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    });
  }

  const classes = ['derm-pin'];
  if (variant === 'selected') classes.push('derm-pin--selected');
  if (align === 'left') classes.push('derm-pin--align-left');
  else if (align === 'right') classes.push('derm-pin--align-right');

  return L.divIcon({
    className: 'derm-pin-wrapper',
    html: `<div class="${classes.join(' ')}"><span class="derm-pin-label">${escapeHtml(name)}</span></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

function createClusterIcon(count: number, hasSelected: boolean): L.DivIcon {
  const classes = ['derm-pin-cluster'];
  if (hasSelected) classes.push('derm-pin-cluster--selected');
  return L.divIcon({
    className: 'derm-pin-wrapper derm-pin-wrapper--cluster',
    html: `<div class="${classes.join(' ')}" aria-hidden="true">${count}</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
}

function syncHospitalMarkerAccessibility(
  marker: L.Marker,
  hosp: Hospital,
  isSelected: boolean,
  isActiveTabStop: boolean,
): HTMLElement | null {
  const el = marker.getElement();
  if (!el) return null;
  el.setAttribute('role', 'button');
  el.setAttribute('aria-label', `${hosp.name}, 상세 정보 보기`);
  el.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
  el.tabIndex = isActiveTabStop ? 0 : -1;
  return el;
}

function syncClusterMarkerAccessibility(
  marker: L.Marker,
  count: number,
  atMaxZoom: boolean,
  isActiveTabStop: boolean,
): HTMLElement | null {
  const el = marker.getElement();
  if (!el) return null;
  el.setAttribute('role', 'button');
  el.setAttribute(
    'aria-label',
    atMaxZoom ? `피부과 ${count}곳 묶음, 병원 선택하기` : `피부과 ${count}곳 묶음, 확대해서 보기`,
  );
  el.removeAttribute('aria-pressed');
  el.tabIndex = isActiveTabStop ? 0 : -1;
  return el;
}

interface MarkerEntry extends MarkerLayoutState {
  hosp: Hospital;
  marker: L.Marker;
}

interface InteractiveMarkerItem {
  key: string;
  el: HTMLElement;
  pt: L.Point;
  activate: () => void;
}

interface ClusterGroup {
  entries: MarkerEntry[];
  pt: L.Point;
  latSum: number;
  lngSum: number;
  hasSelected: boolean;
  hasHighlighted: boolean;
}

interface ClusterEntry {
  marker: L.Marker;
  hasSelected: boolean;
}

export function InteractiveMap({
  ref,
  hospitals,
  selectedHospital,
  onSelectHospital,
  userCoords,
  focusCoords,
  locationName,
}: InteractiveMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const clusterLayerRef = useRef<L.LayerGroup | null>(null);
  const markerEntriesRef = useRef<Map<string, MarkerEntry>>(new Map());
  const singletonEntriesRef = useRef<Map<string, MarkerEntry>>(new Map());
  const clusterByHospitalIdRef = useRef<Map<string, ClusterEntry>>(new Map());
  const interactiveItemsRef = useRef<InteractiveMarkerItem[]>([]);
  const activeMarkerKeyRef = useRef<string | null>(null);
  const clusterCycleIndexRef = useRef<Map<string, number>>(new Map());
  const clusterWorkerRef = useRef<Worker | null>(null);
  const clusterTokenRef = useRef<number>(0);
  const clusterLoadedKeyRef = useRef<string>('');
  const userMarkerRef = useRef<L.Marker | null>(null);
  const onSelectRef = useRef(onSelectHospital);
  const initialFocusRef = useRef(focusCoords);
  const selectedHospitalIdRef = useRef<string | null>(selectedHospital?.id ?? null);
  const highlightedHospitalIdRef = useRef<string | null>(null);

  const applyMarkerVisual = useCallback(
    (entry: MarkerEntry, variant: PinVariant, align: PinAlign): boolean => {
      if (
        entry.variant === variant &&
        entry.align === align &&
        entry.renderedName === entry.hosp.name
      ) {
        return false;
      }
      entry.marker.setIcon(createPinIcon(entry.hosp.name, variant, align));
      entry.marker.setZIndexOffset(getPinZIndexOffset(variant));
      entry.variant = variant;
      entry.align = align;
      entry.renderedName = entry.hosp.name;
      syncHospitalMarkerAccessibility(
        entry.marker,
        entry.hosp,
        entry.hosp.id === selectedHospitalIdRef.current,
        activeMarkerKeyRef.current === `hosp:${entry.hosp.id}`,
      );
      return true;
    },
    [],
  );

  useEffect(() => {
    onSelectRef.current = onSelectHospital;
  }, [onSelectHospital]);

  useEffect(() => {
    selectedHospitalIdRef.current = selectedHospital?.id ?? null;
  }, [selectedHospital]);

  useImperativeHandle(
    ref,
    () => ({
      setHighlightedHospital(nextId: string | null) {
        const prevId = highlightedHospitalIdRef.current;
        if (prevId === nextId) return;
        highlightedHospitalIdRef.current = nextId;

        const map = mapRef.current;
        if (!map) return;

        const { x: mapWidth } = map.getSize();
        applyImperativeHighlight(
          singletonEntriesRef.current,
          prevId,
          nextId,
          selectedHospitalIdRef.current,
          mapWidth,
          (lat, lng) => map.latLngToContainerPoint([lat, lng]),
          applyMarkerVisual
        );

        const updateClusterHighlight = (id: string | null, isHighlighted: boolean) => {
          if (!id) return;
          const clusterEntry = clusterByHospitalIdRef.current.get(id);
          if (!clusterEntry) return;
          const isActive = clusterEntry.hasSelected || isHighlighted;
          clusterEntry.marker.setZIndexOffset(isActive ? 550 : 300);
          const clusterEl = clusterEntry.marker.getElement()?.querySelector('.derm-pin-cluster');
          if (clusterEl) {
            clusterEl.classList.toggle('derm-pin-cluster--selected', isActive);
          }
        };

        updateClusterHighlight(prevId, false);
        updateClusterHighlight(nextId, true);
      },
    }),
    [applyMarkerVisual]
  );

  const applyClusterGroups = useCallback(
    (groups: ClusterGroup[]) => {
      const map = mapRef.current;
      const markersLayer = markersLayerRef.current;
      const clusterLayer = clusterLayerRef.current;
      if (!map || !markersLayer || !clusterLayer) return;

      const { x: mapWidth, y: mapHeight } = map.getSize();
      if (mapWidth <= 0 || mapHeight <= 0) return;

      const selectedId = selectedHospitalIdRef.current;
      const highlightedId = highlightedHospitalIdRef.current;

    // 2. 클러스터 레이어 초기화 및 개별/클러스터 마커 분류
    clusterLayer.clearLayers();
    singletonEntriesRef.current.clear();
    clusterByHospitalIdRef.current.clear();

    const nextInteractiveItems: InteractiveMarkerItem[] = [];
    const maxZoom = map.getMaxZoom();
    const atMaxZoom = map.getZoom() >= maxZoom;
    const singletonList: { entry: MarkerEntry; pt: L.Point; isSelected: boolean }[] = [];

    for (const group of groups) {
      if (group.entries.length === 1) {
        const entry = group.entries[0];
        if (!markersLayer.hasLayer(entry.marker)) {
          entry.marker.addTo(markersLayer);
        }
        singletonEntriesRef.current.set(entry.hosp.id, entry);
        singletonList.push({
          entry,
          pt: group.pt,
          isSelected: entry.hosp.id === selectedId,
        });
      } else {
        // 클러스터에 속한 개별 병원 마커 숨기기
        for (const entry of group.entries) {
          if (markersLayer.hasLayer(entry.marker)) {
            markersLayer.removeLayer(entry.marker);
          }
        }

        const count = group.entries.length;
        const centerLat = group.latSum / count;
        const centerLng = group.lngSum / count;
        const clusterKey = `cluster:${group.entries
          .map((e) => e.hosp.id)
          .sort()
          .join(',')}`;

        const activateCluster = () => {
          const currentMap = mapRef.current;
          if (!currentMap) return;
          const currentZoom = currentMap.getZoom();
          const currentMaxZoom = currentMap.getMaxZoom();

          if (currentZoom >= currentMaxZoom) {
            const nextIdx = (clusterCycleIndexRef.current.get(clusterKey) ?? 0) % group.entries.length;
            clusterCycleIndexRef.current.set(clusterKey, (nextIdx + 1) % group.entries.length);
            onSelectRef.current(group.entries[nextIdx].hosp);
            return;
          }

          const bounds = L.latLngBounds(group.entries.map((e) => [e.hosp.lat, e.hosp.lng] as [number, number]));
          const animate = shouldAnimateMap();
          if (bounds.getNorthEast().equals(bounds.getSouthWest())) {
            currentMap.setView([centerLat, centerLng], Math.min(currentZoom + 2, currentMaxZoom), { animate });
          } else {
            const targetZoom = Math.min(
              Math.max(currentMap.getBoundsZoom(bounds.pad(0.35)), currentZoom + 2),
              currentMaxZoom,
            );
            currentMap.setView(bounds.getCenter(), targetZoom, { animate });
          }
        };

        const isClusterActive = group.hasSelected || group.hasHighlighted;
        const clusterMarker = L.marker([centerLat, centerLng], {
          icon: createClusterIcon(count, isClusterActive),
          zIndexOffset: isClusterActive ? 550 : 300,
        });
        clusterMarker.on('click', activateCluster);
        clusterMarker.addTo(clusterLayer);

        for (const entry of group.entries) {
          clusterByHospitalIdRef.current.set(entry.hosp.id, {
            marker: clusterMarker,
            hasSelected: group.hasSelected,
          });
        }

        const el = syncClusterMarkerAccessibility(clusterMarker, count, atMaxZoom, false);
        if (el) {
          nextInteractiveItems.push({
            key: clusterKey,
            el,
            pt: group.pt,
            activate: activateCluster,
          });
        }
      }
    }

    // 개별(싱글톤) 마커에 대해서만 baseVariant/baseAlign 계산 및 하이라이트 재적용
    relayoutBaseMarkers(
      singletonEntriesRef.current,
      map.getSize(),
      selectedId,
      highlightedId,
      (lat, lng) => map.latLngToContainerPoint([lat, lng]),
      applyMarkerVisual,
    );

    for (const { entry, pt, isSelected } of singletonList) {
      const el = syncHospitalMarkerAccessibility(entry.marker, entry.hosp, isSelected, false);
      if (el) {
        nextInteractiveItems.push({
          key: `hosp:${entry.hosp.id}`,
          el,
          pt,
          activate: () => onSelectRef.current(entry.hosp),
        });
      }
    }

    // 3. 읽기 순서(위→아래, 왼→오른) 정렬 및 로빙 tabindex 동기화
    nextInteractiveItems.sort((a, b) => {
      const rowDiff = Math.round(a.pt.y / 24) - Math.round(b.pt.y / 24);
      return rowDiff !== 0 ? rowDiff : a.pt.x - b.pt.x;
    });

    interactiveItemsRef.current = nextInteractiveItems;

    let activeKey = activeMarkerKeyRef.current;
    if (!activeKey || !nextInteractiveItems.some((item) => item.key === activeKey)) {
      const selectedItem = selectedId
        ? nextInteractiveItems.find(
            (item) => item.key === `hosp:${selectedId}` || item.key.includes(selectedId),
          )
        : undefined;
      activeKey = selectedItem?.key ?? nextInteractiveItems[0]?.key ?? null;
    }
    activeMarkerKeyRef.current = activeKey;

    for (const item of nextInteractiveItems) {
      item.el.tabIndex = item.key === activeKey ? 0 : -1;
    }
  }, [applyMarkerVisual]);

  const handleClusterMessage = useCallback((event: MessageEvent) => {
    const data = event.data as {
      type: string;
      clusters?: Array<Record<string, unknown>>;
      token?: number;
      zoom?: number;
      reason?: string;
    };
    if (!data || data.type !== 'clusters') return;
    if (typeof data.token !== 'number' || data.token !== clusterTokenRef.current) return;
    const rawClusters = data.clusters;
    if (!Array.isArray(rawClusters)) return;

    const map = mapRef.current;
    if (!map) return;

    const selectedId = selectedHospitalIdRef.current;
    const highlightedId = highlightedHospitalIdRef.current;
    const entriesMap = markerEntriesRef.current;
    const groups: ClusterGroup[] = [];

    for (const feature of rawClusters) {
      const props = (feature?.properties as Record<string, unknown>) || {};
      const geometry = feature?.geometry as { type?: string; coordinates?: number[] } | undefined;
      const coords = geometry?.coordinates;
      if (!Array.isArray(coords) || coords.length < 2) continue;
      const lng = Number(coords[0]);
      const lat = Number(coords[1]);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

      const isCluster = typeof props.cluster_id === 'number';
      if (!isCluster) {
        const id = typeof props.id === 'string' ? props.id : null;
        const entry = id ? entriesMap.get(id) : undefined;
        if (!entry) continue;
        const pt = map.latLngToContainerPoint([entry.hosp.lat, entry.hosp.lng]);
        const isSelected = entry.hosp.id === selectedId;
        groups.push({
          entries: [entry],
          pt,
          latSum: entry.hosp.lat,
          lngSum: entry.hosp.lng,
          hasSelected: isSelected,
          hasHighlighted: isSelected || entry.hosp.id === highlightedId,
        });
        continue;
      }

      const memberIds = Array.isArray(props.memberIds)
        ? (props.memberIds as string[]).filter((id) => typeof id === 'string').sort()
        : [];
      const entries: MarkerEntry[] = [];
      let latSum = 0;
      let lngSum = 0;
      for (const id of memberIds) {
        const entry = entriesMap.get(id);
        if (!entry) continue;
        entries.push(entry);
        latSum += entry.hosp.lat;
        lngSum += entry.hosp.lng;
      }
      if (entries.length === 0) continue;
      const count = entries.length;
      const centerLat = latSum / count;
      const centerLng = lngSum / count;
      const pt = map.latLngToContainerPoint([centerLat, centerLng]);
      let hasSelected = false;
      let hasHighlighted = false;
      for (const entry of entries) {
        if (entry.hosp.id === selectedId) hasSelected = true;
        if (entry.hosp.id === highlightedId) hasHighlighted = true;
      }
      groups.push({
        entries,
        pt,
        latSum,
        lngSum,
        hasSelected,
        hasHighlighted: hasSelected || hasHighlighted,
      });
    }

    applyClusterGroups(groups);
  }, [applyClusterGroups]);

  // Supercluster Web Worker lazy 초기화 후 뷰포트 쿼리
  const relayoutMarkers = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!clusterWorkerRef.current) {
      try {
        const worker = new Worker(new URL('../utils/clusterWorker.ts', import.meta.url), {
          type: 'module',
        });
        clusterWorkerRef.current = worker;
        worker.onmessage = (event: MessageEvent) => {
          handleClusterMessage(event);
        };
        worker.onerror = () => {
          clusterWorkerRef.current = null;
        };
      } catch {
        return;
      }
    }
    const worker = clusterWorkerRef.current;
    if (!worker) return;

    const visibleHospitals = hospitals.slice();
    if (selectedHospital && !visibleHospitals.some((h) => h.id === selectedHospital.id)) {
      visibleHospitals.push(selectedHospital);
    }
    const visibleKey = visibleHospitals.map((h) => h.id).join(',');
    if (clusterLoadedKeyRef.current !== visibleKey) {
      clusterLoadedKeyRef.current = visibleKey;
      worker.postMessage({
        type: 'load',
        hospitals: visibleHospitals.map((h) => ({ id: h.id, name: h.name, lat: h.lat, lng: h.lng })),
      });
    }

    const bounds = map.getBounds();
    const bbox: [number, number, number, number] = [
      bounds.getWest(),
      bounds.getSouth(),
      bounds.getEast(),
      bounds.getNorth(),
    ];
    const zoom = Math.round(map.getZoom());
    clusterTokenRef.current += 1;
    const token = clusterTokenRef.current;
    worker.postMessage({ type: 'query', bbox, zoom, token });
  }, [hospitals, selectedHospital, handleClusterMessage]);

  // 최신 relayoutMarkers를 ref에 보관해 지도 초기화 effect의 의존성에서 분리합니다.
  const relayoutMarkersRef = useRef<() => void>(relayoutMarkers);
  useEffect(() => {
    relayoutMarkersRef.current = relayoutMarkers;
  }, [relayoutMarkers]);

  // 지도 이벤트에서 최신 relayoutMarkers를 호출하는 안정적인 래퍼
  const triggerRelayout = useCallback(() => {
    relayoutMarkersRef.current();
  }, []);



  // 지도 초기화 (StrictMode 안전 마운트/해제)
  // triggerRelayout는 빈 deps로 안정적이므로 의존성 배열에 포함하지 않습니다.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const markerEntries = markerEntriesRef.current;
    const singletonEntries = singletonEntriesRef.current;
    const clusterByHospitalId = clusterByHospitalIdRef.current;

    const map = L.map(el, {
      center: [initialFocusRef.current.lat, initialFocusRef.current.lng],
      zoom: 13,
      zoomControl: false,
      attributionControl: true,
    });

    L.tileLayer(OSM_TILES, {
      attribution: TILE_ATTRIBUTION,
      maxZoom: 19,
    }).addTo(map);

    const markersLayer = L.layerGroup().addTo(map);
    const clusterLayer = L.layerGroup().addTo(map);

    mapRef.current = map;
    markersLayerRef.current = markersLayer;
    clusterLayerRef.current = clusterLayer;

    const markerPane = map.getPane('markerPane');

    const handleMarkerFocusIn = (event: FocusEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      const items = interactiveItemsRef.current;
      const focusedItem = items.find((item) => item.el === target);
      if (!focusedItem) return;

      activeMarkerKeyRef.current = focusedItem.key;
      for (const item of items) {
        item.el.tabIndex = item.key === focusedItem.key ? 0 : -1;
      }
    };

    const handleMarkerKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      const items = interactiveItemsRef.current;
      const currentIndex = items.findIndex((item) => item.el === target);
      if (currentIndex === -1) return;

      if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
        event.preventDefault();
        event.stopPropagation();
        items[currentIndex].activate();
        return;
      }

      let nextIndex = -1;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        nextIndex = (currentIndex + 1) % items.length;
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        nextIndex = (currentIndex - 1 + items.length) % items.length;
      } else if (event.key === 'Home') {
        nextIndex = 0;
      } else if (event.key === 'End') {
        nextIndex = items.length - 1;
      }

      if (nextIndex !== -1) {
        event.preventDefault();
        event.stopPropagation();
        const nextItem = items[nextIndex];
        activeMarkerKeyRef.current = nextItem.key;
        for (const item of items) {
          item.el.tabIndex = item.key === nextItem.key ? 0 : -1;
        }
        nextItem.el.focus();
      }
    };

    markerPane?.addEventListener('focusin', handleMarkerFocusIn);
    markerPane?.addEventListener('keydown', handleMarkerKeyDown);

    map.on('zoomend', triggerRelayout);
    map.on('moveend', triggerRelayout);

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
      triggerRelayout();
    });
    resizeObserver.observe(el);

    return () => {
      markerPane?.removeEventListener('focusin', handleMarkerFocusIn);
      markerPane?.removeEventListener('keydown', handleMarkerKeyDown);
      map.off('zoomend', triggerRelayout);
      map.off('moveend', triggerRelayout);
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      clusterLayerRef.current = null;
      markerEntries.clear();
      singletonEntries.clear();
      clusterByHospitalId.clear();
      interactiveItemsRef.current = [];
      activeMarkerKeyRef.current = null;
      userMarkerRef.current = null;
      clusterWorkerRef.current?.terminate();
      clusterWorkerRef.current = null;
      clusterLoadedKeyRef.current = '';
    };
  }, [triggerRelayout]);

  // 포커스 좌표(GPS 갱신 또는 지역명 검색) 변경 시 중심 이동
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.setView([focusCoords.lat, focusCoords.lng], map.getZoom(), { animate: shouldAnimateMap() });
  }, [focusCoords.lat, focusCoords.lng]);

  // 내 위치 마커 갱신 (장식용 비콘: 포커스 및 보조기술에서 제외)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (userMarkerRef.current) {
      userMarkerRef.current.remove();
      userMarkerRef.current = null;
    }

    const userIcon = L.divIcon({
      className: 'derm-pin-wrapper',
      html: '<div class="user-beacon"><div class="user-beacon-pulse"></div><div class="user-beacon-dot"></div></div>',
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    });

    const userMarker = L.marker([userCoords.lat, userCoords.lng], {
      icon: userIcon,
      zIndexOffset: 200,
      interactive: false,
      keyboard: false,
    }).addTo(map);
    userMarker.getElement()?.setAttribute('aria-hidden', 'true');
    userMarkerRef.current = userMarker;
  }, [userCoords.lat, userCoords.lng]);

  // 병원 마커: id 기준으로 재사용하고, 화면 공간 충돌 검사로 라벨/컴팩트 핀을 자동 배치합니다.
  // relayoutMarkers는 hospitals/selectedHospital 변경 시에만 재실행하면 되므로 의존성에서 제외합니다.
  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;

    selectedHospitalIdRef.current = selectedHospital?.id ?? null;

    // A4: 120핀 상한 제거 — 전수 렌더(Supercluster가 뷰포트 외/겹침을 클러스터 처리)
    const visibleHospitals = hospitals.slice();
    if (selectedHospital && !visibleHospitals.some((h) => h.id === selectedHospital.id)) {
      visibleHospitals.push(selectedHospital);
    }

    const visibleIds = new Set<string>();
    for (const hosp of visibleHospitals) {
      if (!Number.isFinite(hosp.lat) || !Number.isFinite(hosp.lng)) continue;
      visibleIds.add(hosp.id);

      const existing = markerEntriesRef.current.get(hosp.id);

      if (existing) {
        const latLngChanged =
          existing.marker.getLatLng().lat !== hosp.lat || existing.marker.getLatLng().lng !== hosp.lng;
        if (latLngChanged) existing.marker.setLatLng([hosp.lat, hosp.lng]);
        existing.hosp = hosp;
        existing.name = hosp.name;
        existing.lat = hosp.lat;
        existing.lng = hosp.lng;
        continue;
      }

      const initialVariant: PinVariant = 'compact';
      const entry: MarkerEntry = {
        id: hosp.id,
        name: hosp.name,
        lat: hosp.lat,
        lng: hosp.lng,
        hosp,
        variant: initialVariant,
        align: 'center',
        baseVariant: initialVariant,
        baseAlign: 'center',
        renderedName: hosp.name,
        marker: L.marker([hosp.lat, hosp.lng], {
          icon: createPinIcon(hosp.name, initialVariant, 'center'),
          title: hosp.name,
          zIndexOffset: getPinZIndexOffset(initialVariant),
        }),
      };
      entry.marker.on('click', () => {
        onSelectRef.current(entry.hosp);
      });
      entry.marker.addTo(layer);
      syncHospitalMarkerAccessibility(entry.marker, hosp, hosp.id === selectedHospital?.id, false);
      markerEntriesRef.current.set(hosp.id, entry);
    }

    for (const [id, entry] of markerEntriesRef.current) {
      if (!visibleIds.has(id)) {
        layer.removeLayer(entry.marker);
        markerEntriesRef.current.delete(id);
      }
    }

    relayoutMarkers();
  }, [hospitals, selectedHospital, relayoutMarkers]);

  // 선택된 병원 변경 시 부드럽게 이동
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedHospital) return;
    map.panTo([selectedHospital.lat, selectedHospital.lng], { animate: shouldAnimateMap() });
  }, [selectedHospital]);

  const displayedCount = hospitals.length;
  const pillText = `지도 위 핀을 눌러 상세 확인 · ${displayedCount}곳`;
  const mapRegionLabel = locationName ? `${locationName} 주변 피부과 지도` : '주변 피부과 지도';

  return (
    <div className="map-glass-frame">
      <div className="map-controls">
        <button
          type="button"
          className="glass-btn map-ctrl-btn"
          onClick={() => mapRef.current?.zoomIn()}
          aria-label="지도 확대"
          title="지도 확대"
        >
          <PlusIcon size={18} />
        </button>
        <button
          type="button"
          className="glass-btn map-ctrl-btn"
          onClick={() => mapRef.current?.zoomOut()}
          aria-label="지도 축소"
          title="지도 축소"
        >
          <MinusIcon size={18} />
        </button>
        <button
          type="button"
          className="glass-btn map-ctrl-btn is-locate"
          onClick={() => {
            const map = mapRef.current;
            if (!map) return;
            if (shouldAnimateMap()) {
              map.flyTo([userCoords.lat, userCoords.lng], 14, { duration: 0.55 });
            } else {
              map.setView([userCoords.lat, userCoords.lng], 14, { animate: false });
            }
          }}
          aria-label="내 위치로 이동"
          title="내 위치로 이동"
        >
          <CrosshairIcon size={18} />
        </button>
      </div>

      <div
        ref={containerRef}
        className="leaflet-map-canvas"
        role="region"
        aria-label={mapRegionLabel}
      />

      <div className="map-overlay-pill glass-pill">{pillText}</div>
    </div>
  );
}
