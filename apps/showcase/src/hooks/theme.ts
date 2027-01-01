import { useLayoutEffect, useState, useSyncExternalStore } from 'react';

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

/**
 * The theme mode the visitor chose, remembered in this browser, and applied as the `light` or
 * `dark` class on `<html>`, which the theme's colors follow. In the system mode the page follows the
 * system's own choice as it changes. `public/thememode.js` sets the class before the first paint;
 * this keeps it right afterwards.
 */
export const useThemeMode = () => {
  const [mode, setMode] = useState(() =>
    parseThemeMode(readStorage('patina.theme.mode')),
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
    setMode(next);
    writeStorage('patina.theme.mode', next);
  };
  return { mode, changeMode };
};

/**
 * The color theme the visitor chose among Patina's built-in ones, remembered in this browser, and
 * applied as `data-patina-theme` on `<html>`, which the themes' colors take effect under. It is the
 * default until the visitor chooses, and again if their theme is no longer offered (Patina's
 * `themeInUse`).
 * `public/thememode.js` sets the attribute before the first paint; this keeps it right afterwards.
 */
export const useThemeName = () => {
  const [chosen, setChosen] = useState(() => readStorage('patina.theme.name'));
  const theme = themeInUse(BUILT_IN_THEMES, chosen, DEFAULT_THEME);
  useLayoutEffect(() => {
    document.documentElement.dataset.patinaTheme = theme;
  }, [theme]);
  const changeTheme = (next: string) => {
    setChosen(next);
    writeStorage('patina.theme.name', next);
  };
  return { theme, changeTheme };
};
