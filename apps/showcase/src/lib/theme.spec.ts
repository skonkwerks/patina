import { describe, expect, it } from 'vitest';

import { isDarkMode, isThemeMode, parseThemeMode } from './theme.js';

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
