import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  FOCUSABLE_SELECTOR,
  getFocusableElements,
  getNextWrappedFocusIndex,
  isFocusableElement,
  type FocusableElementLike,
} from '../src/utils/modalFocusTrap.ts';

interface MockElement extends FocusableElementLike {
  id: string;
  attrs: Record<string, string>;
  inInertOrHiddenAncestor?: boolean;
  display?: string;
  visibility?: string;
  rectsLength?: number;
}

function createMockElement(
  id: string,
  options?: {
    disabled?: boolean;
    tabIndex?: number;
    attrs?: Record<string, string>;
    inInertOrHiddenAncestor?: boolean;
    display?: string;
    visibility?: string;
    rectsLength?: number;
  }
): MockElement {
  const attrs = options?.attrs ?? {};
  return {
    id,
    disabled: options?.disabled ?? false,
    tabIndex: options?.tabIndex ?? 0,
    attrs,
    inInertOrHiddenAncestor: options?.inInertOrHiddenAncestor ?? false,
    display: options?.display ?? 'block',
    visibility: options?.visibility ?? 'visible',
    rectsLength: options?.rectsLength ?? 1,
    hasAttribute(name: string) {
      return Object.prototype.hasOwnProperty.call(attrs, name);
    },
    getAttribute(name: string) {
      return Object.prototype.hasOwnProperty.call(attrs, name) ? attrs[name] : null;
    },
    closest() {
      return options?.inInertOrHiddenAncestor ? {} : null;
    },
    getClientRects() {
      return { length: options?.rectsLength ?? 1 };
    },
  };
}

describe('getNextWrappedFocusIndex', () => {
  it('wraps forward Tab from the last element to the first element', () => {
    assert.equal(getNextWrappedFocusIndex(6, 5, false), 0);
  });

  it('wraps forward Tab from container/sheet focus (index -1) to the first element', () => {
    assert.equal(getNextWrappedFocusIndex(6, -1, false), 0);
  });

  it('returns null for forward Tab on intermediate elements so native Tab proceeds', () => {
    assert.equal(getNextWrappedFocusIndex(6, 0, false), null);
    assert.equal(getNextWrappedFocusIndex(6, 3, false), null);
    assert.equal(getNextWrappedFocusIndex(6, 4, false), null);
  });

  it('wraps backward Shift+Tab from the first element to the last element', () => {
    assert.equal(getNextWrappedFocusIndex(6, 0, true), 5);
  });

  it('wraps backward Shift+Tab from container/sheet focus (index -1) to the last element', () => {
    assert.equal(getNextWrappedFocusIndex(6, -1, true), 5);
  });

  it('returns null for backward Shift+Tab on non-first elements so native Shift+Tab proceeds', () => {
    assert.equal(getNextWrappedFocusIndex(6, 1, true), null);
    assert.equal(getNextWrappedFocusIndex(6, 5, true), null);
  });

  it('keeps focus trapped on the single focusable element for both Tab and Shift+Tab', () => {
    assert.equal(getNextWrappedFocusIndex(1, 0, false), 0);
    assert.equal(getNextWrappedFocusIndex(1, 0, true), 0);
    assert.equal(getNextWrappedFocusIndex(1, -1, false), 0);
    assert.equal(getNextWrappedFocusIndex(1, -1, true), 0);
  });

  it('returns null when there are no focusable elements', () => {
    assert.equal(getNextWrappedFocusIndex(0, -1, false), null);
    assert.equal(getNextWrappedFocusIndex(0, -1, true), null);
  });
});

describe('getFocusableElements and isFocusableElement', () => {
  it('filters out disabled, hidden, aria-hidden, inert, negative tabindex, and invisible elements', () => {
    const shareBtn = createMockElement('share-btn');
    const disabledBtn = createMockElement('disabled-btn', { disabled: true });
    const disabledAttrBtn = createMockElement('disabled-attr-btn', { attrs: { disabled: '' } });
    const hiddenBtn = createMockElement('hidden-btn', { attrs: { hidden: '' } });
    const ariaHiddenBtn = createMockElement('aria-hidden-btn', {
      attrs: { 'aria-hidden': 'true' },
    });
    const inertDescendant = createMockElement('inert-btn', { inInertOrHiddenAncestor: true });
    const negativeTabIndexEl = createMockElement('sheet', { tabIndex: -1 });
    const negativeTabIndexAttrEl = createMockElement('sheet-attr', { attrs: { tabindex: '-1' } });
    const displayNoneBtn = createMockElement('display-none-btn', { display: 'none' });
    const visibilityHiddenBtn = createMockElement('visibility-hidden-btn', {
      visibility: 'hidden',
    });
    const zeroRectBtn = createMockElement('zero-rect-btn', { rectsLength: 0 });
    const callLink = createMockElement('call-link');
    const toastActionBtn = createMockElement('toast-action-btn');

    let queriedSelector = '';
    const container = {
      querySelectorAll(selector: string) {
        queriedSelector = selector;
        return [
          shareBtn,
          disabledBtn,
          disabledAttrBtn,
          hiddenBtn,
          ariaHiddenBtn,
          inertDescendant,
          negativeTabIndexEl,
          negativeTabIndexAttrEl,
          displayNoneBtn,
          visibilityHiddenBtn,
          zeroRectBtn,
          callLink,
          toastActionBtn,
        ];
      },
    };

    const result = getFocusableElements(container, {
      getComputedStyle: (el) => {
        const mock = el as MockElement;
        return { display: mock.display, visibility: mock.visibility };
      },
    });

    assert.equal(queriedSelector, FOCUSABLE_SELECTOR);
    assert.deepEqual(
      result.map((el) => el.id),
      ['share-btn', 'call-link', 'toast-action-btn']
    );
  });

  it('reflects dynamically mounted and unmounted toast action buttons across calls', () => {
    const shareBtn = createMockElement('share-btn');
    const callLink = createMockElement('call-link');
    const toastActionBtn = createMockElement('toast-action-btn');
    let toastMounted = false;

    const container = {
      querySelectorAll() {
        return toastMounted ? [shareBtn, callLink, toastActionBtn] : [shareBtn, callLink];
      },
    };

    const styleOpt = {
      getComputedStyle: () => ({ display: 'inline-flex', visibility: 'visible' }),
    };

    assert.deepEqual(
      getFocusableElements(container, styleOpt).map((el) => el.id),
      ['share-btn', 'call-link']
    );

    toastMounted = true;
    assert.deepEqual(
      getFocusableElements(container, styleOpt).map((el) => el.id),
      ['share-btn', 'call-link', 'toast-action-btn']
    );

    toastMounted = false;
    assert.deepEqual(
      getFocusableElements(container, styleOpt).map((el) => el.id),
      ['share-btn', 'call-link']
    );
  });

  it('rejects visibility collapse elements directly', () => {
    const collapsed = createMockElement('collapsed', { visibility: 'collapse' });
    assert.equal(
      isFocusableElement(collapsed, {
        getComputedStyle: () => ({ display: 'block', visibility: 'collapse' }),
      }),
      false
    );
  });
});
