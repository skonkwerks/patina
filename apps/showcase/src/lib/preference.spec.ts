import { describe, expect, it } from 'vitest';

import { isBoolean, parsePreference } from './preference.js';

describe('parsePreference', () => {
  it('reads back a valid stored value', () => {
    expect(parsePreference('true', false, isBoolean)).toBe(true);
    expect(parsePreference('false', true, isBoolean)).toBe(false);
  });

  it('falls back when nothing is stored', () => {
    expect(parsePreference(null, true, isBoolean)).toBe(true);
  });

  it('falls back when the stored text is not JSON, or not a valid value', () => {
    expect(parsePreference('yes', false, isBoolean)).toBe(false);
    expect(parsePreference('"true"', false, isBoolean)).toBe(false);
    expect(parsePreference('1', false, isBoolean)).toBe(false);
  });
});
