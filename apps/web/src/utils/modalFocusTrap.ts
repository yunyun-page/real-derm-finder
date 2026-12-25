export const FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  'audio[controls]',
  'video[controls]',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

export interface FocusableElementLike {
  disabled?: boolean;
  tabIndex?: number;
  hasAttribute?: (name: string) => boolean;
  getAttribute?: (name: string) => string | null;
  closest?: (selector: string) => unknown;
  getClientRects?: () => { length: number };
  focus?: (options?: FocusOptions) => void;
}

export interface FocusableContainerLike<T extends FocusableElementLike = HTMLElement> {
  querySelectorAll: (selector: string) => ArrayLike<T>;
}

export interface FocusableQueryOptions {
  getComputedStyle?: (element: FocusableElementLike) => {
    display?: string;
    visibility?: string;
  };
}

export function isFocusableElement(
  element: FocusableElementLike,
  options?: FocusableQueryOptions
): boolean {
  if (element.disabled || element.hasAttribute?.('disabled')) {
    return false;
  }

  if (element.hasAttribute?.('hidden') || element.getAttribute?.('aria-hidden') === 'true') {
    return false;
  }

  if (element.closest?.('[hidden], [inert], [aria-hidden="true"]')) {
    return false;
  }

  const rawTabIndex = element.getAttribute?.('tabindex');
  if (rawTabIndex !== null && rawTabIndex !== undefined) {
    const parsed = Number.parseInt(rawTabIndex, 10);
    if (!Number.isNaN(parsed) && parsed < 0) {
      return false;
    }
  } else if (typeof element.tabIndex === 'number' && element.tabIndex < 0) {
    return false;
  }

  const computeStyle =
    options?.getComputedStyle ??
    (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function'
      ? (el: FocusableElementLike) => window.getComputedStyle(el as Element)
      : undefined);

  if (computeStyle) {
    const style = computeStyle(element);
    if (style.display === 'none' || style.visibility === 'hidden' || style.visibility === 'collapse') {
      return false;
    }
  }

  if (typeof element.getClientRects === 'function' && element.getClientRects().length === 0) {
    return false;
  }

  return true;
}

export function getFocusableElements<T extends FocusableElementLike = HTMLElement>(
  container: FocusableContainerLike<T>,
  options?: FocusableQueryOptions
): T[] {
  const candidates = Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR));
  return candidates.filter((el) => isFocusableElement(el, options));
}

/**
 * 모달 내부 포커스 래핑 시 이동할 대상 인덱스를 계산합니다.
 * 래핑이 필요 없는 중간 요소 이동이나 포커스 가능 요소가 없는 경우 null을 반환합니다.
 */
export function getNextWrappedFocusIndex(
  focusableCount: number,
  currentIndex: number,
  shiftKey: boolean
): number | null {
  if (focusableCount <= 0) {
    return null;
  }

  if (shiftKey) {
    if (currentIndex <= 0) {
      return focusableCount - 1;
    }
    return null;
  }

  if (currentIndex === -1 || currentIndex >= focusableCount - 1) {
    return 0;
  }

  return null;
}
