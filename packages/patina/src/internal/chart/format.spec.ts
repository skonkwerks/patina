import { describe, expect, it } from 'vitest';

import {
  durationFormat,
  exactTimeFormat,
  numberTickFormat,
  timeTickFormat,
  timeValueFormat,
} from './format.js';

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

  it('writes the day or the time of a tick alone, not its year', () => {
    const write = (at: number) => timeTickFormat('en-US', 'UTC', [at])(at);
    expect(write(Date.UTC(2026, 10, 1))).toBe('Nov 1');
    expect(write(Date.UTC(2026, 10, 1, 6))).toBe('6:00 AM');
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

describe('exactTimeFormat', () => {
  const minute = Date.UTC(2026, 11, 28, 14, 5);
  const write = (...times: number[]) =>
    exactTimeFormat('en-US', 'UTC', times)(times[0] ?? 0);

  it('has seconds, or milliseconds, only where two times need them', () => {
    expect(write(minute, minute + 60_000)).toMatch(/2:05\sPM/);
    expect(write(minute, minute + 9000)).toMatch(/2:05:00\sPM/);
    expect(write(minute, minute + 9)).toMatch(/2:05:00\.000\sPM/);
  });
});

describe('durationFormat', () => {
  const write = (seconds: number) => durationFormat('en-US')(seconds * 1000);

  it('writes the two largest units, and never sixty of one', () => {
    expect([0, 45, 60, 90, 3599.6, 7500, 7169, 7180, -5].map(write)).toEqual([
      '0 sec',
      '45 sec',
      '1 min',
      '1 min 30 sec',
      '1 hr',
      '2 hr 5 min',
      '1 hr 59 min',
      '2 hr',
      '0 sec',
    ]);
  });
});
