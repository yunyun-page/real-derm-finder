import { useEffect, useRef } from 'react';
import L from 'leaflet';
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

function createPinIcon(name: string, isHighlighted: boolean): L.DivIcon {
  return L.divIcon({
    className: 'derm-pin-wrapper',
    html: `<div class="derm-pin ${isHighlighted ? 'derm-pin--selected' : ''}"><span class="derm-pin-label">${escapeHtml(name)}</span></div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

interface MarkerEntry {
  hosp: Hospital;
  marker: L.Marker;
  isHighlighted: boolean;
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

  useEffect(() => {
    onSelectRef.current = onSelectHospital;
  }, [onSelectHospital]);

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

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });
    resizeObserver.observe(el);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      markerEntries.clear();
      userMarkerRef.current = null;
    };
  }, []);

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
      iconSize: [0, 0],
      iconAnchor: [0, 0],
    });

    userMarkerRef.current = L.marker([userCoords.lat, userCoords.lng], {
      icon: userIcon,
      zIndexOffset: 200,
      interactive: false,
    }).addTo(map);
  }, [userCoords.lat, userCoords.lng, locationName]);

  // 병원 마커: id 기준으로 재사용하고, 사라진 것만 제거·바뀐 것만 아이콘을 교체합니다.
  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;

    const visibleHospitals = hospitals.slice(0, MAX_RENDERED_MARKERS);
    if (selectedHospital && !visibleHospitals.some((h) => h.id === selectedHospital.id)) {
      visibleHospitals.push(selectedHospital);
    }

    const visibleIds = new Set<string>();
    for (const hosp of visibleHospitals) {
      if (!Number.isFinite(hosp.lat) || !Number.isFinite(hosp.lng)) continue;
      visibleIds.add(hosp.id);

      const isHighlighted = selectedHospital?.id === hosp.id || highlightedHospitalId === hosp.id;
      const existing = markerEntriesRef.current.get(hosp.id);

      if (existing) {
        const latLngChanged =
          existing.marker.getLatLng().lat !== hosp.lat || existing.marker.getLatLng().lng !== hosp.lng;
        if (latLngChanged) existing.marker.setLatLng([hosp.lat, hosp.lng]);
        if (existing.isHighlighted !== isHighlighted || existing.hosp.name !== hosp.name) {
          existing.marker.setIcon(createPinIcon(hosp.name, isHighlighted));
          existing.marker.setZIndexOffset(isHighlighted ? 600 : 100);
        }
        existing.hosp = hosp;
        existing.isHighlighted = isHighlighted;
        continue;
      }

      const entry: MarkerEntry = {
        hosp,
        isHighlighted,
        marker: L.marker([hosp.lat, hosp.lng], {
          icon: createPinIcon(hosp.name, isHighlighted),
          title: hosp.name,
          zIndexOffset: isHighlighted ? 600 : 100,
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
  }, [hospitals, selectedHospital, highlightedHospitalId]);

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
