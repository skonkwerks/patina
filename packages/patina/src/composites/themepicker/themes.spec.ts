import { describe, expect, it } from 'vitest';

import { BUILT_IN_THEMES, themeInUse } from './themes.js';

const OWN = [
  { id: 'acme', name: 'Acme' },
  { id: 'acme-night', name: 'Acme Night' },
] as const;

describe('themeInUse', () => {
  it('is the chosen theme while the app offers it', () => {
    expect(themeInUse(BUILT_IN_THEMES, 'nord', 'patina')).toBe('nord');
    expect(themeInUse(OWN, 'acme-night', 'acme')).toBe('acme-night');
  });

  it('is the default until the person chooses', () => {
    expect(themeInUse(BUILT_IN_THEMES, null, 'catppuccin')).toBe('catppuccin');
  });

  it('is the default once the chosen theme is no longer offered', () => {
    expect(themeInUse(OWN, 'nord', 'acme')).toBe('acme');
    expect(themeInUse(BUILT_IN_THEMES, 'solarized', 'patina')).toBe('patina');
  });
});
