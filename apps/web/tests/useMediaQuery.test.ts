import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it } from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { useMediaQuery } from '../src/hooks/useMediaQuery.ts';

interface CapturedStore {
  value: boolean;
  subscribe: (onStoreChange: () => void) => () => void;
  getSnapshot: () => boolean;
  getServerSnapshot?: () => boolean;
}

interface ReactClientInternals {
  H: {
    useCallback: <T extends (...args: never[]) => unknown>(callback: T) => T;
    useSyncExternalStore: <T>(
      subscribe: (onStoreChange: () => void) => () => void,
      getSnapshot: () => T,
      getServerSnapshot?: () => T
    ) => T;
  } | null;
}

/**
 * Invokes `useMediaQuery` with a minimal React 19 hook dispatcher so we can
 * verify `getSnapshot`, `subscribe`, and `getServerSnapshot` under `node --test`
 * without requiring a browser DOM.
 */
function runUseMediaQuery(query: string): CapturedStore {
  const internals = (
    React as unknown as {
      __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE?: ReactClientInternals;
    }
  ).__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;

  assert.ok(internals, 'expected React client internals to be available');

  let captured: CapturedStore | null = null;
  const previousDispatcher = internals.H;
  internals.H = {
    useCallback: (callback) => callback,
    useSyncExternalStore: (subscribe, getSnapshot, getServerSnapshot) => {
      const value = getSnapshot() as unknown as boolean;
      captured = {
        value,
        subscribe,
        getSnapshot: getSnapshot as unknown as () => boolean,
        getServerSnapshot: getServerSnapshot as unknown as (() => boolean) | undefined,
      };
      return value as never;
    },
  };

  function Probe() {
    return useMediaQuery(query);
  }

  try {
    Probe();
  } finally {
    internals.H = previousDispatcher;
  }

  assert.ok(captured, 'expected useSyncExternalStore to be invoked');
  return captured;
}

function createViewportMatchMedia(initialWidth: number) {
  let viewportWidth = initialWidth;
  const listenersByQuery = new Map<string, Set<() => void>>();

  const evaluateQuery = (query: string): boolean => {
    const maxMatch = query.match(/max-width:\s*(\d+)px/i);
    if (maxMatch) {
      return viewportWidth <= Number(maxMatch[1]);
    }
    const minMatch = query.match(/min-width:\s*(\d+)px/i);
    if (minMatch) {
      return viewportWidth >= Number(minMatch[1]);
    }
    return false;
  };

  const matchMedia = (query: string) => {
    let listeners = listenersByQuery.get(query);
    if (!listeners) {
      listeners = new Set();
      listenersByQuery.set(query, listeners);
    }

    return {
      media: query,
      get matches() {
        return evaluateQuery(query);
      },
      addEventListener(event: string, listener: () => void) {
        if (event === 'change') {
          listeners.add(listener);
        }
      },
      removeEventListener(event: string, listener: () => void) {
        if (event === 'change') {
          listeners.delete(listener);
        }
      },
    };
  };

  return {
    matchMedia,
    setWidth(nextWidth: number) {
      viewportWidth = nextWidth;
      for (const listeners of listenersByQuery.values()) {
        for (const listener of listeners) {
          listener();
        }
      }
    },
    listenerCount(query: string) {
      return listenersByQuery.get(query)?.size ?? 0;
    },
  };
}

function withMockWindow(value: unknown, fn: () => void) {
  const globalRecord = globalThis as Record<string, unknown>;
  const hadWindow = Object.prototype.hasOwnProperty.call(globalRecord, 'window');
  const previousWindow = globalRecord.window;

  if (value === undefined) {
    delete globalRecord.window;
  } else {
    globalRecord.window = value;
  }

  try {
    fn();
  } finally {
    if (hadWindow) {
      globalRecord.window = previousWindow;
    } else {
      delete globalRecord.window;
    }
  }
}

describe('useMediaQuery', () => {
  it('returns false and provides a safe no-op unsubscribe when window is undefined', () => {
    withMockWindow(undefined, () => {
      const store = runUseMediaQuery('(max-width: 1023px)');
      assert.equal(store.value, false);
      assert.equal(store.getSnapshot(), false);
      assert.equal(store.getServerSnapshot?.(), false);
      const unsubscribe = store.subscribe(() => {});
      assert.doesNotThrow(() => unsubscribe());
    });
  });

  it('returns false when window.matchMedia is absent', () => {
    withMockWindow({}, () => {
      const store = runUseMediaQuery('(max-width: 1023px)');
      assert.equal(store.value, false);
      assert.equal(store.getSnapshot(), false);
      const unsubscribe = store.subscribe(() => {});
      assert.doesNotThrow(() => unsubscribe());
    });
  });

  it('returns true for mobile viewports (<= 1023px) and false for desktop viewports (>= 1024px)', () => {
    const mobileEnv = createViewportMatchMedia(390);
    withMockWindow({ matchMedia: mobileEnv.matchMedia }, () => {
      assert.equal(runUseMediaQuery('(max-width: 1023px)').value, true);

      mobileEnv.setWidth(1023);
      assert.equal(runUseMediaQuery('(max-width: 1023px)').value, true);

      mobileEnv.setWidth(1024);
      assert.equal(runUseMediaQuery('(max-width: 1023px)').value, false);

      mobileEnv.setWidth(1280);
      assert.equal(runUseMediaQuery('(max-width: 1023px)').value, false);
    });
  });

  it('subscribes to MediaQueryList change events across the 1023px/1024px breakpoint and cleans up on unsubscribe', () => {
    const query = '(max-width: 1023px)';
    const env = createViewportMatchMedia(1280);

    withMockWindow({ matchMedia: env.matchMedia }, () => {
      const store = runUseMediaQuery(query);
      assert.equal(store.getSnapshot(), false);

      let notifications = 0;
      const unsubscribe = store.subscribe(() => {
        notifications += 1;
      });
      assert.equal(env.listenerCount(query), 1);

      env.setWidth(1023);
      assert.equal(notifications, 1);
      assert.equal(store.getSnapshot(), true);

      env.setWidth(1024);
      assert.equal(notifications, 2);
      assert.equal(store.getSnapshot(), false);

      unsubscribe();
      assert.equal(env.listenerCount(query), 0);

      env.setWidth(390);
      assert.equal(notifications, 2);
    });
  });

  it('renders safely with false on SSR via getServerSnapshot', () => {
    function Probe() {
      const isMobile = useMediaQuery('(max-width: 1023px)');
      return React.createElement('div', { 'data-mobile': String(isMobile) });
    }

    withMockWindow(undefined, () => {
      const html = renderToStaticMarkup(React.createElement(Probe));
      assert.equal(html, '<div data-mobile="false"></div>');
    });
  });
});

describe('App responsive tabpanel wiring regression check', () => {
  it('declares isDesktop via useIsDesktop() and isMobileViewport before panel-map and panel-list bindings', () => {
    const appSource = readFileSync(resolve(import.meta.dirname, '../src/App.tsx'), 'utf8');
    const desktopMatch = appSource.match(/const\s+isDesktop\s*=\s*useIsDesktop\(\);/);
    assert.ok(
      desktopMatch && desktopMatch.index !== undefined,
      'App.tsx must declare const isDesktop = useIsDesktop();'
    );

    const mobileMatch = appSource.match(/const\s+isMobileViewport\s*=\s*!isDesktop;/);
    assert.ok(
      mobileMatch && mobileMatch.index !== undefined,
      'App.tsx must declare const isMobileViewport = !isDesktop;'
    );
    assert.ok(
      mobileMatch.index > desktopMatch.index,
      'isMobileViewport must be declared after isDesktop'
    );

    const panelMapIdx = appSource.indexOf("{isMobileViewport && viewMode === 'map' && (");
    const panelListRoleIdx = appSource.indexOf("role={isMobileViewport ? 'tabpanel' : undefined}");
    const panelListLabelIdx = appSource.indexOf(
      "aria-labelledby={isMobileViewport ? 'tab-list' : undefined}"
    );
    const panelListTabIndexIdx = appSource.indexOf('tabIndex={isMobileViewport ? 0 : undefined}');

    assert.ok(panelMapIdx > mobileMatch.index, 'panel-map must reference isMobileViewport after declaration');
    assert.ok(panelListRoleIdx > mobileMatch.index, 'panel-list role must reference isMobileViewport after declaration');
    assert.ok(panelListLabelIdx > mobileMatch.index, 'panel-list aria-labelledby must reference isMobileViewport after declaration');
    assert.ok(panelListTabIndexIdx > mobileMatch.index, 'panel-list tabIndex must reference isMobileViewport after declaration');
  });
});
