import { useState, useEffect, useCallback, useSyncExternalStore } from 'react';

export type Theme = 'light' | 'dark';
export type ThemePreference = Theme | 'system';

const STORAGE_KEY = 'rdf_theme';

function getInitialThemePreference(): ThemePreference {
  if (typeof window === 'undefined') return 'system';

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'system' || saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // Use the system setting when local storage is unavailable.
  }

  return 'system';
}

function getSystemTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function useTheme() {
  const [themePreference, setThemePreferenceState] = useState<ThemePreference>(getInitialThemePreference);
  const subscribeToSystemTheme = useCallback(
    (onChange: () => void) => {
      if (themePreference !== 'system') return () => {};

      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      mediaQuery.addEventListener('change', onChange);
      return () => mediaQuery.removeEventListener('change', onChange);
    },
    [themePreference]
  );
  const systemTheme = useSyncExternalStore(subscribeToSystemTheme, getSystemTheme, () => 'light');
  const theme = themePreference === 'system' ? systemTheme : themePreference;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = theme;
    const themeColor = theme === 'dark' ? '#141610' : '#f6f6ee';
    document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
      meta.setAttribute('content', themeColor);
      meta.removeAttribute('media');
    });
  }, [theme]);

  const setThemePreference = useCallback((nextPreference: ThemePreference) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, nextPreference);
    } catch {
      // ignore storage quota errors
    }
    setThemePreferenceState(nextPreference);
  }, []);

  return {
    themePreference,
    isDark: theme === 'dark',
    setThemePreference,
  };
}
