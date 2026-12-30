import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import {
  DEFAULT_THEME,
  isDarkMode,
  isThemeMode,
  parseThemeMode,
} from './theme.js';

describe('isThemeMode', () => {
  it('accepts the three modes and nothing else', () => {
    expect(['system', 'light', 'dark'].every(isThemeMode)).toBe(true);
    expect([null, '', 'Dark', 1, true].some(isThemeMode)).toBe(false);
  });
});

describe('parseThemeMode', () => {
  it('reads each mode it stored', () => {
    expect(parseThemeMode('system')).toBe('system');
    expect(parseThemeMode('light')).toBe('light');
    expect(parseThemeMode('dark')).toBe('dark');
  });

  it('follows the system when nothing, or something else, is stored', () => {
    expect(parseThemeMode(null)).toBe('system');
    expect(parseThemeMode('')).toBe('system');
    expect(parseThemeMode('Dark')).toBe('system');
  });
});

describe('isDarkMode', () => {
  it('is dark in the dark mode and light in the light mode, whatever the system prefers', () => {
    expect(isDarkMode('dark', false)).toBe(true);
    expect(isDarkMode('light', true)).toBe(false);
  });

  it('follows the system in the system mode', () => {
    expect(isDarkMode('system', true)).toBe(true);
    expect(isDarkMode('system', false)).toBe(false);
  });
});

/** The ids of Patina's built-in themes, read from its source, as the catalog's spec reads it. */
const builtInThemeIds = () => {
  const source = readFileSync(
    new URL(
      '../../../../packages/patina/src/composites/themepicker/themes.ts',
      import.meta.url,
    ),
    'utf8',
  );
  const list = /export const BUILT_IN_THEMES = \[(.*?)\] as const/s.exec(
    source,
  );
  return [...(list?.[1] ?? '').matchAll(/id: '([a-z]+)'/g)].map(
    (match) => match[1] ?? '',
  );
};

/** The ids `public/thememode.js` applies before the first paint. */
const scriptThemeIds = () => {
  const script = readFileSync(
    new URL('../../public/thememode.js', import.meta.url),
    'utf8',
  );
  const list = /\[((?:\s*'[a-z]+',?)+)\s*\]\.indexOf\(\s*theme\b/.exec(script);
  return [...(list?.[1] ?? '').matchAll(/'([a-z]+)'/g)].map(
    (match) => match[1] ?? '',
  );
};

const sorted = (ids: readonly string[]) =>
  [...ids].sort((a, b) => a.localeCompare(b, 'en'));

describe('the themes the showcase offers', () => {
  it("are applied before the first paint, each of Patina's built-in themes", () => {
    const builtIn = builtInThemeIds();
    expect(builtIn.length).toBeGreaterThan(0);
    expect(sorted(scriptThemeIds())).toEqual(sorted(builtIn));
  });

  it('include the default', () => {
    expect(builtInThemeIds()).toContain(DEFAULT_THEME);
  });

  it('open in the default before the first paint, as index.html names it', () => {
    const page = readFileSync(
      new URL('../../index.html', import.meta.url),
      'utf8',
    );
    expect(/<html\b[^>]*\bdata-patina-theme="([a-z]+)"/.exec(page)?.[1]).toBe(
      DEFAULT_THEME,
    );
  });
});
