import { useEffect, useLayoutEffect, useSyncExternalStore } from 'react';

import {
  BUILT_IN_THEMES,
  themeInUse,
  type ThemeModeValue,
} from '@skonkwerks/patina';

import { readStorage, writeStorage } from '../lib/storage.js';
import { DEFAULT_THEME, isDarkMode, parseThemeMode } from '../lib/theme.js';

const DARK_QUERY = '(prefers-color-scheme: dark)';

const subscribeToSystem = (onChange: () => void) => {
  const query = window.matchMedia(DARK_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};
const systemPrefersDark = () => window.matchMedia(DARK_QUERY).matches;

/** Follows the theme and the mode the page is in, which `<html>` holds. */
const subscribeToTheme = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributeFilter: ['data-patina-theme', 'data-theme-mode'],
  });
  return () => observer.disconnect();
};
const modeOfPage = () =>
  parseThemeMode(
    document.documentElement.dataset.themeMode ??
      readStorage('patina.theme.mode'),
  );

/**
 * The theme mode the visitor chose, remembered in this browser, and applied as the `light` or
 * `dark` class on `<html>`, which the theme's colors follow. In the system mode the page follows the
 * system's own choice as it changes. `public/thememode.js` sets the class before the first paint;
 * this keeps it right afterwards. A mode chosen on the page is held in `data-theme-mode` on `<html>`, so
 * every control of it on the page agrees.
 */
export const useThemeMode = () => {
  const mode = useSyncExternalStore<ThemeModeValue>(
    subscribeToTheme,
    modeOfPage,
    () => 'system',
  );
  const prefersDark = useSyncExternalStore(
    subscribeToSystem,
    systemPrefersDark,
    // In the build there is no system to ask; the page's own class is set before the first paint.
    () => false,
  );
  useLayoutEffect(() => {
    const isDark = isDarkMode(mode, prefersDark);
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.classList.toggle('light', !isDark);
  }, [mode, prefersDark]);
  const changeMode = (next: ThemeModeValue) => {
    document.documentElement.dataset.themeMode = next;
    writeStorage('patina.theme.mode', next);
  };
  return { mode, changeMode };
};

const themeOfPage = () =>
  themeInUse(
    BUILT_IN_THEMES,
    document.documentElement.dataset.patinaTheme ?? null,
    DEFAULT_THEME,
  );

/**
 * The color theme of the page, among Patina's built-in ones: `data-patina-theme` on `<html>`, which
 * the themes' colors take effect under, and the default for a theme that is not offered (Patina's
 * `themeInUse`). The attribute is the one place it is held, so a theme chosen elsewhere on the page,
 * as in the theme swatch's example, is chosen here too. The choice is remembered in this browser, and
 * `public/thememode.js` sets the attribute from it before the first paint.
 */
export const useThemeName = () => {
  const theme = useSyncExternalStore<ReturnType<typeof themeOfPage>>(
    subscribeToTheme,
    themeOfPage,
    () => DEFAULT_THEME,
  );
  useEffect(() => {
    // Until the visitor chooses, nothing is stored, so they follow the default if it changes.
    if (theme !== (readStorage('patina.theme.name') ?? DEFAULT_THEME)) {
      writeStorage('patina.theme.name', theme);
    }
  }, [theme]);
  const changeTheme = (next: string) => {
    document.documentElement.dataset.patinaTheme = next;
  };
  return { theme, changeTheme };
};
