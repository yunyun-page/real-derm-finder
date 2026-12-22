import { useCallback, useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './InteractiveMap.css';
import type { Hospital } from '@real-derm-finder/shared';
import { CrosshairIcon, MinusIcon, PlusIcon } from './icons';

const OSM_TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

const MAX_RENDERED_MARKERS = 120;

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

interface InteractiveMapProps {
  hospitals: Hospital[];
  selectedHospital: Hospital | null;
  highlightedHospitalId?: string | null;
  onSelectHospital: (hosp: Hospital) => void;
  userCoords: { lat: number; lng: number };
  focusCoords: { lat: number; lng: number };
  locationName?: string;
}

type PinVariant = 'selected' | 'label' | 'compact';
type PinAlign = 'center' | 'left' | 'right';

function createPinIcon(name: string, variant: PinVariant, align: PinAlign): L.DivIcon {
  if (variant === 'compact') {
    return L.divIcon({
      className: 'derm-pin-wrapper derm-pin-wrapper--compact',
      html: '<div class="derm-pin-compact" aria-hidden="true"></div>',
      iconSize: [40, 40],
      iconAnchor: [20, 20],
    });
  }

  const classes = ['derm-pin'];
  if (variant === 'selected') classes.push('derm-pin--selected');
  if (align === 'left') classes.push('derm-pin--align-left');
  else if (align === 'right') classes.push('derm-pin--align-right');

  return L.divIcon({
    className: 'derm-pin-wrapper',
    html: `<div class="${classes.join(' ')}"><span class="derm-pin-label">${escapeHtml(name)}</span></div>`,
    iconSize: [40, 40],
    iconAnchor: [20, 40],
  });
}

function getPinZIndexOffset(variant: PinVariant): number {
  if (variant === 'selected') return 600;
  if (variant === 'label') return 200;
  return 100;
}

interface MarkerEntry {
  hosp: Hospital;
  marker: L.Marker;
  variant: PinVariant;
  align: PinAlign;
  renderedName: string;
}

interface LabelBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export function InteractiveMap({
  hospitals,
  selectedHospital,
  highlightedHospitalId = null,
  onSelectHospital,
  userCoords,
  focusCoords,
  locationName,
}: InteractiveMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const markerEntriesRef = useRef<Map<string, MarkerEntry>>(new Map());
  const userMarkerRef = useRef<L.Marker | null>(null);
  const onSelectRef = useRef(onSelectHospital);
  const initialFocusRef = useRef(focusCoords);
  const selectedHospitalIdRef = useRef<string | null>(selectedHospital?.id ?? null);
  const highlightedHospitalIdRef = useRef<string | null>(highlightedHospitalId);

  useEffect(() => {
    onSelectRef.current = onSelectHospital;
  }, [onSelectHospital]);

  useEffect(() => {
    selectedHospitalIdRef.current = selectedHospital?.id ?? null;
    highlightedHospitalIdRef.current = highlightedHospitalId;
  }, [selectedHospital, highlightedHospitalId]);

  const relayoutMarkers = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;

    const { x: mapWidth, y: mapHeight } = map.getSize();
    if (mapWidth <= 0 || mapHeight <= 0) return;

    const selectedId = selectedHospitalIdRef.current;
    const highlightedId = highlightedHospitalIdRef.current;
    const entries = Array.from(markerEntriesRef.current.values());

    // 선택/호버된 핀을 우선 배치해 항상 라벨이 보이도록 보장합니다.
    entries.sort((a, b) => {
      const aHigh = a.hosp.id === selectedId || a.hosp.id === highlightedId ? 1 : 0;
      const bHigh = b.hosp.id === selectedId || b.hosp.id === highlightedId ? 1 : 0;
      return bHigh - aHigh;
    });

    const placedBoxes: LabelBox[] = [];

    for (const entry of entries) {
      const isHighlighted = entry.hosp.id === selectedId || entry.hosp.id === highlightedId;
      const pt = map.latLngToContainerPoint([entry.hosp.lat, entry.hosp.lng]);

      const maxLabelWidth = isHighlighted ? 210 : 132;
      const pillWidth = Math.min(maxLabelWidth + 32, Math.max(76, entry.hosp.name.length * 12 + 34));
      const pillHeight = 30;

      let align: PinAlign = 'center';
      let boxLeft = pt.x - pillWidth / 2;
      let boxRight = pt.x + pillWidth / 2;

      if (boxLeft < 10) {
        align = 'left';
        boxLeft = pt.x - 12;
        boxRight = boxLeft + pillWidth;
      } else if (boxRight > mapWidth - 10) {
        align = 'right';
        boxRight = pt.x + 12;
        boxLeft = boxRight - pillWidth;
      }

      const boxBottom = pt.y - 6;
      const boxTop = boxBottom - pillHeight;

      let variant: PinVariant;
      if (isHighlighted) {
        variant = 'selected';
        placedBoxes.push({ left: boxLeft, top: boxTop, right: boxRight, bottom: boxBottom });
      } else {
        const inOverlayPill = boxTop < 58 && boxLeft < Math.min(mapWidth - 68, 260);
        const inMapControls = boxTop < 154 && boxRight > mapWidth - 66;
        const outOfBounds =
          pt.x < 12 ||
          pt.x > mapWidth - 12 ||
          boxTop < 8 ||
          pt.y > mapHeight - 8 ||
          boxLeft < 4 ||
          boxRight > mapWidth - 4;
        const overlaps = placedBoxes.some(
          (b) =>
            boxLeft - 6 < b.right &&
            boxRight + 6 > b.left &&
            boxTop - 4 < b.bottom &&
            boxBottom + 4 > b.top
        );

        if (inOverlayPill || inMapControls || outOfBounds || overlaps) {
          variant = 'compact';
          align = 'center';
        } else {
          variant = 'label';
          placedBoxes.push({ left: boxLeft, top: boxTop, right: boxRight, bottom: boxBottom });
        }
      }

      if (
        entry.variant !== variant ||
        entry.align !== align ||
        entry.renderedName !== entry.hosp.name
      ) {
        entry.marker.setIcon(createPinIcon(entry.hosp.name, variant, align));
        entry.marker.setZIndexOffset(getPinZIndexOffset(variant));
        entry.variant = variant;
        entry.align = align;
        entry.renderedName = entry.hosp.name;
      }
    }
  }, []);

  // 지도 초기화 (StrictMode 안전 마운트/해제)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const markerEntries = markerEntriesRef.current;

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

    mapRef.current = map;
    markersLayerRef.current = markersLayer;

    map.on('zoomend', relayoutMarkers);
    map.on('moveend', relayoutMarkers);

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
      relayoutMarkers();
    });
    resizeObserver.observe(el);

    return () => {
      map.off('zoomend', relayoutMarkers);
      map.off('moveend', relayoutMarkers);
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      markerEntries.clear();
      userMarkerRef.current = null;
    };
  }, [relayoutMarkers]);

  // 포커스 좌표(GPS 갱신 또는 지역명 검색) 변경 시 중심 이동
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.setView([focusCoords.lat, focusCoords.lng], map.getZoom(), { animate: shouldAnimateMap() });
  }, [focusCoords.lat, focusCoords.lng]);

  // 내 위치 마커 갱신
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (userMarkerRef.current) {
      userMarkerRef.current.remove();
      userMarkerRef.current = null;
    }

    const userIcon = L.divIcon({
      className: 'derm-pin-wrapper',
      html: `<div class="user-beacon" title="${escapeHtml(locationName || '내 위치')}"><div class="user-beacon-pulse"></div><div class="user-beacon-dot"></div></div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    });

    userMarkerRef.current = L.marker([userCoords.lat, userCoords.lng], {
      icon: userIcon,
      zIndexOffset: 200,
      interactive: false,
    }).addTo(map);
  }, [userCoords.lat, userCoords.lng, locationName]);

  // 병원 마커: id 기준으로 재사용하고, 화면 공간 충돌 검사로 라벨/컴팩트 핀을 자동 배치합니다.
  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;

    selectedHospitalIdRef.current = selectedHospital?.id ?? null;
    highlightedHospitalIdRef.current = highlightedHospitalId;

    const visibleHospitals = hospitals.slice(0, MAX_RENDERED_MARKERS);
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
        continue;
      }

      const initialVariant: PinVariant = 'compact';
      const entry: MarkerEntry = {
        hosp,
        variant: initialVariant,
        align: 'center',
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
      markerEntriesRef.current.set(hosp.id, entry);
    }

    for (const [id, entry] of markerEntriesRef.current) {
      if (!visibleIds.has(id)) {
        layer.removeLayer(entry.marker);
        markerEntriesRef.current.delete(id);
      }
    }

    relayoutMarkers();
  }, [hospitals, selectedHospital, highlightedHospitalId, relayoutMarkers]);

  // 선택된 병원 변경 시 부드럽게 이동
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedHospital) return;
    map.panTo([selectedHospital.lat, selectedHospital.lng], { animate: shouldAnimateMap() });
  }, [selectedHospital]);

  const displayedCount = Math.min(hospitals.length, MAX_RENDERED_MARKERS);
  const pillText =
    hospitals.length > MAX_RENDERED_MARKERS
      ? `지도 핀 ${displayedCount}곳 표시 (전체 ${hospitals.length}곳)`
      : `지도 위 핀을 눌러 상세 확인 · ${hospitals.length}곳`;

  return (
    <div className="map-glass-frame">
      <div ref={containerRef} className="leaflet-map-canvas" />

      <div className="map-overlay-pill glass-pill">{pillText}</div>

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
    </div>
  );
}
