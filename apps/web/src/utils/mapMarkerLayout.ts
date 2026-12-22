export type PinVariant = 'selected' | 'label' | 'compact';
export type PinAlign = 'center' | 'left' | 'right';

export interface Point2D {
  x: number;
  y: number;
}

export interface LabelBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface MarkerLayoutState {
  id: string;
  name: string;
  lat: number;
  lng: number;
  variant: PinVariant;
  align: PinAlign;
  baseVariant: PinVariant;
  baseAlign: PinAlign;
  renderedName: string;
}

export function getPinZIndexOffset(variant: PinVariant): number {
  if (variant === 'selected') return 600;
  if (variant === 'label') return 200;
  return 100;
}

export function computePinPlacement(
  name: string,
  pt: Point2D,
  mapWidth: number,
  isPromoted: boolean
): { align: PinAlign; box: LabelBox } {
  const maxLabelWidth = isPromoted ? 210 : 132;
  const pillWidth = Math.min(maxLabelWidth + 32, Math.max(76, name.length * 12 + 34));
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

  return {
    align,
    box: { left: boxLeft, top: boxTop, right: boxRight, bottom: boxBottom },
  };
}

export interface RelayoutStats {
  overlapChecks: number;
  visualUpdates: number;
}

/**
 * Computes base marker placement (prioritizing selectedId only) and applies
 * visual updates. Any active imperative highlight is re-applied at the end so
 * zoom, pan, resize, and list updates keep the hovered pin promoted without
 * shifting neighboring base pins or double-updating the highlighted icon.
 */
export function relayoutBaseMarkers<T extends MarkerLayoutState>(
  entriesMap: Map<string, T>,
  mapSize: Point2D,
  selectedId: string | null,
  highlightedId: string | null,
  project: (lat: number, lng: number) => Point2D,
  applyVisual: (entry: T, variant: PinVariant, align: PinAlign) => boolean
): RelayoutStats {
  const stats: RelayoutStats = { overlapChecks: 0, visualUpdates: 0 };
  const { x: mapWidth, y: mapHeight } = mapSize;
  if (mapWidth <= 0 || mapHeight <= 0) return stats;

  const entries = Array.from(entriesMap.values());

  // 선택된 핀을 우선 배치해 항상 라벨이 보이도록 보장합니다.
  entries.sort((a, b) => {
    const aSel = a.id === selectedId ? 1 : 0;
    const bSel = b.id === selectedId ? 1 : 0;
    return bSel - aSel;
  });

  const placedBoxes: LabelBox[] = [];
  let highlightedPt: Point2D | null = null;

  for (const entry of entries) {
    const isSelected = entry.id === selectedId;
    const pt = project(entry.lat, entry.lng);
    if (entry.id === highlightedId) {
      highlightedPt = pt;
    }

    const { align: candidateAlign, box } = computePinPlacement(
      entry.name,
      pt,
      mapWidth,
      isSelected
    );

    let baseVariant: PinVariant;
    let baseAlign: PinAlign = candidateAlign;

    if (isSelected) {
      baseVariant = 'selected';
      placedBoxes.push(box);
    } else {
      const inOverlayPill = box.top < 58 && box.left < Math.min(mapWidth - 68, 260);
      const inMapControls = box.top < 154 && box.right > mapWidth - 66;
      const outOfBounds =
        pt.x < 12 ||
        pt.x > mapWidth - 12 ||
        box.top < 8 ||
        pt.y > mapHeight - 8 ||
        box.left < 4 ||
        box.right > mapWidth - 4;

      let overlaps = false;
      if (!inOverlayPill && !inMapControls && !outOfBounds) {
        for (const b of placedBoxes) {
          stats.overlapChecks += 1;
          if (
            box.left - 6 < b.right &&
            box.right + 6 > b.left &&
            box.top - 4 < b.bottom &&
            box.bottom + 4 > b.top
          ) {
            overlaps = true;
            break;
          }
        }
      }

      if (inOverlayPill || inMapControls || outOfBounds || overlaps) {
        baseVariant = 'compact';
        baseAlign = 'center';
      } else {
        baseVariant = 'label';
        placedBoxes.push(box);
      }
    }

    entry.baseVariant = baseVariant;
    entry.baseAlign = baseAlign;

    // Defer visual update for the currently highlighted marker until the end of relayout.
    if (entry.id !== highlightedId || isSelected) {
      if (applyVisual(entry, baseVariant, baseAlign)) {
        stats.visualUpdates += 1;
      }
    }
  }

  // Re-apply active imperative highlight on top of the refreshed base layout.
  if (highlightedId && highlightedId !== selectedId) {
    const highlightedEntry = entriesMap.get(highlightedId);
    if (highlightedEntry) {
      const pt = highlightedPt ?? project(highlightedEntry.lat, highlightedEntry.lng);
      const { align } = computePinPlacement(highlightedEntry.name, pt, mapWidth, true);
      if (applyVisual(highlightedEntry, 'selected', align)) {
        stats.visualUpdates += 1;
      }
    }
  }

  return stats;
}

/**
 * Updates at most two markers in O(1) time when imperative hover/focus changes.
 * Restores the previously highlighted marker to its cached base layout unless it
 * is the selected hospital, and promotes the newly highlighted marker to the
 * `selected` variant with edge-aware alignment and zIndexOffset 600.
 */
export function applyImperativeHighlight<T extends MarkerLayoutState>(
  entriesMap: Map<string, T>,
  prevId: string | null,
  nextId: string | null,
  selectedId: string | null,
  mapWidth: number,
  project: (lat: number, lng: number) => Point2D,
  applyVisual: (entry: T, variant: PinVariant, align: PinAlign) => boolean
): number {
  if (prevId === nextId) return 0;

  let visualUpdates = 0;

  if (prevId && prevId !== selectedId) {
    const prevEntry = entriesMap.get(prevId);
    if (prevEntry && applyVisual(prevEntry, prevEntry.baseVariant, prevEntry.baseAlign)) {
      visualUpdates += 1;
    }
  }

  if (nextId && nextId !== selectedId) {
    const nextEntry = entriesMap.get(nextId);
    if (nextEntry) {
      let align: PinAlign = 'center';
      if (mapWidth > 0) {
        const pt = project(nextEntry.lat, nextEntry.lng);
        align = computePinPlacement(nextEntry.name, pt, mapWidth, true).align;
      }
      if (applyVisual(nextEntry, 'selected', align)) {
        visualUpdates += 1;
      }
    }
  }

  return visualUpdates;
}
