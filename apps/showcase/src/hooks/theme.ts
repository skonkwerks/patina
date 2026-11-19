import { useLayoutEffect, useState, useSyncExternalStore } from 'react';

import type { ThemeModeValue } from '@skonkwerks/patina';

import { readStorage, writeStorage } from '../lib/storage.js';
import { isDarkMode, parseThemeMode } from '../lib/theme.js';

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
