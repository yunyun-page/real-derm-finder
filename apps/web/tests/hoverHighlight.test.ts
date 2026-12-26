import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it } from 'node:test';
import { formatUpdatedDateTimeKst } from '../src/utils/dateTime.ts';
import {
  applyImperativeHighlight,
  computePinPlacement,
  getPinZIndexOffset,
  relayoutBaseMarkers,
  type MarkerLayoutState,
  type PinAlign,
  type PinVariant,
  type Point2D,
} from '../src/utils/mapMarkerLayout.ts';

interface FallbackHospital {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

interface MockMarkerEntry extends MarkerLayoutState {
  zIndexOffset: number;
  setIconCalls: number;
}

const SEOUL_CENTER = { lat: 37.5665, lng: 126.978 };
const VIEWPORT: Point2D = { x: 900, y: 800 };
const ZOOM = 13;

function projectWebMercator(lat: number, lng: number, zoom: number): Point2D {
  const scale = 256 * 2 ** zoom;
  const x = ((lng + 180) / 360) * scale;
  const sinLat = Math.sin((lat * Math.PI) / 180);
  const y = (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * scale;
  return { x, y };
}

function createProjector(center: { lat: number; lng: number }, zoom: number, viewport: Point2D) {
  const centerWorld = projectWebMercator(center.lat, center.lng, zoom);
  return (lat: number, lng: number): Point2D => {
    const world = projectWebMercator(lat, lng, zoom);
    return {
      x: world.x - centerWorld.x + viewport.x / 2,
      y: world.y - centerWorld.y + viewport.y / 2,
    };
  };
}

function loadSeoul120Hospitals(): FallbackHospital[] {
  const dataPath = resolve(import.meta.dirname, '../public/data/fallbackHospitals.json');
  const raw = JSON.parse(readFileSync(dataPath, 'utf8')) as { hospitals?: FallbackHospital[] } | FallbackHospital[];
  const list = Array.isArray(raw) ? raw : (raw.hospitals ?? []);

  return [...list]
    .filter((h) => Number.isFinite(h.lat) && Number.isFinite(h.lng))
    .sort((a, b) => {
      const da = (a.lat - SEOUL_CENTER.lat) ** 2 + (a.lng - SEOUL_CENTER.lng) ** 2;
      const db = (b.lat - SEOUL_CENTER.lat) ** 2 + (b.lng - SEOUL_CENTER.lng) ** 2;
      return da - db;
    })
    .slice(0, 120);
}

function createMarkerMap(hospitals: FallbackHospital[]): Map<string, MockMarkerEntry> {
  const map = new Map<string, MockMarkerEntry>();
  for (const h of hospitals) {
    map.set(h.id, {
      id: h.id,
      name: h.name,
      lat: h.lat,
      lng: h.lng,
      variant: 'compact',
      align: 'center',
      baseVariant: 'compact',
      baseAlign: 'center',
      renderedName: h.name,
      zIndexOffset: getPinZIndexOffset('compact'),
      setIconCalls: 0,
    });
  }
  return map;
}

function applyMockVisual(entry: MockMarkerEntry, variant: PinVariant, align: PinAlign): boolean {
  if (entry.variant === variant && entry.align === align && entry.renderedName === entry.name) {
    return false;
  }
  entry.variant = variant;
  entry.align = align;
  entry.renderedName = entry.name;
  entry.zIndexOffset = getPinZIndexOffset(variant);
  entry.setIconCalls += 1;
  return true;
}

describe('imperative map highlight and base marker relayout', () => {
  it('updates at most two markers with zero relayouts and zero overlap checks during a 10-card hover sweep', () => {
    const hospitals = loadSeoul120Hospitals();
    assert.equal(hospitals.length, 120);

    const entries = createMarkerMap(hospitals);
    const project = createProjector(SEOUL_CENTER, ZOOM, VIEWPORT);

    let relayoutCalls = 0;
    const runRelayout = (selectedId: string | null, highlightedId: string | null) => {
      relayoutCalls += 1;
      return relayoutBaseMarkers(entries, VIEWPORT, selectedId, highlightedId, project, applyMockVisual);
    };

    const initialStats = runRelayout(null, null);
    assert.equal(relayoutCalls, 1);
    assert.ok(initialStats.overlapChecks > 0, 'initial layout should run overlap detection');

    // Snapshot base variants/alignments and reset per-marker icon counters
    const baseSnapshot = new Map<string, { variant: PinVariant; align: PinAlign; zIndexOffset: number }>();
    for (const [id, entry] of entries) {
      baseSnapshot.set(id, {
        variant: entry.baseVariant,
        align: entry.baseAlign,
        zIndexOffset: getPinZIndexOffset(entry.baseVariant),
      });
      entry.setIconCalls = 0;
    }

    const sweepIds = hospitals.slice(0, 10).map((h) => h.id);
    let currentHighlighted: string | null = null;
    let totalHoverVisualUpdates = 0;

    for (const id of sweepIds) {
      // Hover enter
      const enterUpdates = applyImperativeHighlight(
        entries,
        currentHighlighted,
        id,
        null,
        VIEWPORT.x,
        project,
        applyMockVisual
      );
      currentHighlighted = id;
      assert.ok(enterUpdates <= 2, `enter transition updated ${enterUpdates} markers`);
      totalHoverVisualUpdates += enterUpdates;

      const hovered = entries.get(id)!;
      const expectedAlign = computePinPlacement(hovered.name, project(hovered.lat, hovered.lng), VIEWPORT.x, true).align;
      assert.equal(hovered.variant, 'selected');
      assert.equal(hovered.align, expectedAlign);
      assert.equal(hovered.zIndexOffset, 600);

      // Hover leave
      const leaveUpdates = applyImperativeHighlight(
        entries,
        currentHighlighted,
        null,
        null,
        VIEWPORT.x,
        project,
        applyMockVisual
      );
      currentHighlighted = null;
      assert.ok(leaveUpdates <= 2, `leave transition updated ${leaveUpdates} markers`);
      totalHoverVisualUpdates += leaveUpdates;

      const base = baseSnapshot.get(id)!;
      assert.equal(hovered.variant, base.variant);
      assert.equal(hovered.align, base.align);
      assert.equal(hovered.zIndexOffset, base.zIndexOffset);
    }

    // Also test direct card-to-card transition (at most 2 marker updates)
    const firstId = sweepIds[0]!;
    const secondId = sweepIds[1]!;
    applyImperativeHighlight(entries, null, firstId, null, VIEWPORT.x, project, applyMockVisual);
    const directSwitchUpdates = applyImperativeHighlight(
      entries,
      firstId,
      secondId,
      null,
      VIEWPORT.x,
      project,
      applyMockVisual
    );
    assert.ok(directSwitchUpdates <= 2, `direct switch updated ${directSwitchUpdates} markers`);
    applyImperativeHighlight(entries, secondId, null, null, VIEWPORT.x, project, applyMockVisual);

    assert.equal(relayoutCalls, 1, 'hover transitions must not invoke relayoutMarkers');
    assert.ok(totalHoverVisualUpdates <= 20, `expected <= 20 updates across 20 enter/leave transitions, got ${totalHoverVisualUpdates}`);

    // Confirm every single marker matches its cached base state after sweep
    for (const [id, entry] of entries) {
      const base = baseSnapshot.get(id)!;
      assert.equal(entry.variant, base.variant);
      assert.equal(entry.align, base.align);
      assert.equal(entry.zIndexOffset, base.zIndexOffset);
    }
  });

  it('keeps selectedHospital highlighted when hovered and unhovered', () => {
    const hospitals = loadSeoul120Hospitals();
    const entries = createMarkerMap(hospitals);
    const project = createProjector(SEOUL_CENTER, ZOOM, VIEWPORT);
    const selectedId = hospitals[0]!.id;

    relayoutBaseMarkers(entries, VIEWPORT, selectedId, null, project, applyMockVisual);
    const selectedEntry = entries.get(selectedId)!;
    assert.equal(selectedEntry.variant, 'selected');
    assert.equal(selectedEntry.zIndexOffset, 600);
    selectedEntry.setIconCalls = 0;

    const enterUpdates = applyImperativeHighlight(
      entries,
      null,
      selectedId,
      selectedId,
      VIEWPORT.x,
      project,
      applyMockVisual
    );
    const leaveUpdates = applyImperativeHighlight(
      entries,
      selectedId,
      null,
      selectedId,
      VIEWPORT.x,
      project,
      applyMockVisual
    );

    assert.equal(enterUpdates, 0);
    assert.equal(leaveUpdates, 0);
    assert.equal(selectedEntry.setIconCalls, 0);
    assert.equal(selectedEntry.variant, 'selected');
    assert.equal(selectedEntry.zIndexOffset, 600);
  });

  it('re-applies active imperative highlight after relayoutMarkers on zoom or pan', () => {
    const hospitals = loadSeoul120Hospitals();
    const entries = createMarkerMap(hospitals);
    const zoom13Project = createProjector(SEOUL_CENTER, 13, VIEWPORT);
    const zoom15Project = createProjector(SEOUL_CENTER, 15, VIEWPORT);

    relayoutBaseMarkers(entries, VIEWPORT, null, null, zoom13Project, applyMockVisual);
    const compactEntry = Array.from(entries.values()).find((e) => e.baseVariant === 'compact');
    assert.ok(compactEntry, 'expected at least one compact pin in dense Seoul dataset');

    // Hover the compact pin
    applyImperativeHighlight(entries, null, compactEntry.id, null, VIEWPORT.x, zoom13Project, applyMockVisual);
    assert.equal(compactEntry.variant, 'selected');
    assert.equal(compactEntry.zIndexOffset, 600);

    // Zoom in while hovered: relayoutMarkers recalculates base layout and keeps highlight active
    relayoutBaseMarkers(entries, VIEWPORT, null, compactEntry.id, zoom15Project, applyMockVisual);
    assert.equal(compactEntry.variant, 'selected');
    assert.equal(compactEntry.zIndexOffset, 600);

    // Unhover restores the refreshed zoom-15 base variant and alignment
    applyImperativeHighlight(entries, compactEntry.id, null, null, VIEWPORT.x, zoom15Project, applyMockVisual);
    assert.equal(compactEntry.variant, compactEntry.baseVariant);
    assert.equal(compactEntry.align, compactEntry.baseAlign);
    assert.equal(compactEntry.zIndexOffset, getPinZIndexOffset(compactEntry.baseVariant));
  });
});

describe('formatUpdatedDateTimeKst', () => {
  it('formats KST timestamps identically while reusing one hoisted Intl.DateTimeFormat instance', () => {
    const OriginalDateTimeFormat = Intl.DateTimeFormat;
    let constructorCalls = 0;

    const SpyDateTimeFormat = new Proxy(OriginalDateTimeFormat, {
      construct(target, args, newTarget) {
        constructorCalls += 1;
        return Reflect.construct(target, args, newTarget);
      },
      apply(target, thisArg, args) {
        constructorCalls += 1;
        return Reflect.apply(target, thisArg, args);
      },
    });

    Object.defineProperty(Intl, 'DateTimeFormat', {
      value: SpyDateTimeFormat,
      configurable: true,
      writable: true,
    });

    try {
      const sampleIso = '2026-11-03T06:45:00.000Z';
      const first = formatUpdatedDateTimeKst(sampleIso);
      const second = formatUpdatedDateTimeKst(sampleIso);
      const midnightUtc = formatUpdatedDateTimeKst('2026-12-31T15:05:00.000Z');

      assert.equal(first, '2026.11.03 15:45');
      assert.equal(second, first);
      assert.equal(midnightUtc, '2027.01.01 00:05');
      assert.equal(formatUpdatedDateTimeKst(null), '');
      assert.equal(formatUpdatedDateTimeKst('not-a-date'), '');
      assert.equal(constructorCalls, 0, 'formatUpdatedDateTimeKst must not construct new Intl.DateTimeFormat instances');
    } finally {
      Object.defineProperty(Intl, 'DateTimeFormat', {
        value: OriginalDateTimeFormat,
        configurable: true,
        writable: true,
      });
    }
  });
});
