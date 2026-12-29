import type { ThemeModeValue } from '@skonkwerks/patina';

/** Whether a stored value is a theme mode. */
export const isThemeMode = (value: unknown): value is ThemeModeValue =>
  value === 'system' || value === 'light' || value === 'dark';

/** The theme mode a stored value names, or `system` for a value that names none. */
export const parseThemeMode = (stored: string | null): ThemeModeValue =>
  isThemeMode(stored) ? stored : 'system';

/**
 * Whether the page is dark: the mode chosen, or the system's when the mode follows it.
 * `public/thememode.js` applies the same rule before the first paint.
 */
export const isDarkMode = (
  mode: ThemeModeValue,
  systemPrefersDark: boolean,
): boolean => mode === 'dark' || (mode === 'system' && systemPrefersDark);

/**
 * The color theme the showcase opens in until the visitor chooses, among Patina's built-in themes,
 * all of which it offers: Catppuccin, its look before it offered the others. `index.html` names it
 * too, for the first paint, which `lib/theme.spec.ts` holds to it.
 */
export const DEFAULT_THEME = 'catppuccin';
