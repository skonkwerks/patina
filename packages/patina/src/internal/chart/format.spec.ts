import { describe, expect, it } from 'vitest';

import { numberTickFormat, timeTickFormat, timeValueFormat } from './format.js';

describe('numberTickFormat', () => {
  it('writes as many decimals as the tick step needs', () => {
    expect(numberTickFormat('en-US', [0, 0.25, 0.5])(0.25)).toBe('0.25');
    expect(numberTickFormat('en-US', [0, 5, 10])(5)).toBe('5');
  });

  it('shortens large values the locale way', () => {
    expect(numberTickFormat('en-US', [0, 10_000, 20_000])(20_000)).toBe('20K');
  });
});

describe('timeTickFormat', () => {
  it('writes the day at midnight among hours, in the axis zone', () => {
    const midnight = Date.UTC(2026, 11, 28, 0);
    const ticks = [midnight, midnight + 6 * 3_600_000];
    const format = timeTickFormat('en-US', 'UTC', ticks);
    expect(format(midnight)).toBe('Dec 28');
    expect(format(midnight + 6 * 3_600_000)).toBe('6:00 AM');
  });
});

describe('timeValueFormat', () => {
  it('names UTC in a full time, and leaves the hour out for whole days', () => {
    const at = Date.UTC(2026, 11, 28, 14);
    expect(timeValueFormat('en-US', 'UTC', [at])(at)).toBe(
      'Dec 28, 2026, 2:00 PM UTC',
    );
    const day = Date.UTC(2026, 11, 28);
    expect(timeValueFormat('en-US', 'UTC', [day])(day)).toBe('Dec 28, 2026');
  });
});
