import { describe, expect, it } from 'vitest';

import {
  columnSlot,
  makeScale,
  positionDomain,
  stepTicks,
  valueDomain,
} from './scale.js';

const HOUR = 60 * 60 * 1000;

describe('makeScale', () => {
  it('places a linear value in proportion, and back', () => {
    const scale = makeScale({
      type: 'linear',
      domain: [0, 100],
      range: [0, 500],
    });
    expect(scale.at(25)).toBe(125);
    expect(scale.valueAt(125)).toBe(25);
  });

  it('runs a vertical axis from its foot', () => {
    const scale = makeScale({
      type: 'linear',
      domain: [0, 10],
      range: [200, 0],
    });
    expect(scale.at(0)).toBe(200);
    expect(scale.at(10)).toBe(0);
  });

  it('gives each power of ten the same length on a logarithmic axis', () => {
    const scale = makeScale({
      type: 'logarithmic',
      domain: [1, 1000],
      range: [300, 0],
    });
    expect(scale.at(10)).toBeCloseTo(200);
    expect(scale.at(100)).toBeCloseTo(100);
  });

  it('holds no value of zero or less on a logarithmic axis', () => {
    const scale = makeScale({
      type: 'logarithmic',
      domain: [1, 1000],
      range: [300, 0],
    });
    expect(scale.holds(0)).toBe(false);
    expect(scale.holds(-5)).toBe(false);
    expect(scale.holds(5)).toBe(true);
  });

  it('marks the powers of ten on a long logarithmic axis', () => {
    const scale = makeScale({
      type: 'logarithmic',
      domain: [1000, 1e8],
      range: [300, 0],
    });
    expect(scale.ticks(5)).toEqual(
      [1e3, 1e4, 1e5, 1e6, 1e7, 1e8].filter((_, i) => i % 2 === 0),
    );
  });

  it('adds the 3s between the powers when each decade has room', () => {
    const scale = makeScale({
      type: 'logarithmic',
      domain: [1, 100],
      range: [300, 0],
    });
    expect(scale.ticks(6)).toEqual([1, 3, 10, 30, 100]);
  });

  it('keeps 1000 a power of ten, whose logarithm floating point leaves under 3', () => {
    const scale = makeScale({
      type: 'logarithmic',
      domain: [1, 1e4],
      range: [300, 0],
    });
    expect(scale.ticks(5)).toContain(1000);
  });

  it('marks a UTC time axis at round hours of UTC', () => {
    const start = Date.UTC(2026, 11, 28, 0, 0);
    const scale = makeScale({
      type: 'datetime',
      domain: [start, start + 12 * HOUR],
      range: [0, 600],
      timeZone: 'UTC',
    });
    const ticks = scale.ticks(6);
    expect(ticks.length).toBeGreaterThan(2);
    for (const tick of ticks) {
      expect(new Date(tick).getUTCMinutes()).toBe(0);
      expect(new Date(tick).getUTCHours() % 3).toBe(0);
    }
  });

  it('marks a short time axis twice, where a coarser step would mark it once', () => {
    const start = Date.UTC(2026, 10, 1);
    const scale = makeScale({
      type: 'datetime',
      domain: [start, start + 29 * 24 * HOUR],
      range: [0, 260],
      timeZone: 'UTC',
    });
    // d3 steps by the month for 2 asked, and November has one first.
    expect(scale.ticks(2).map((tick) => new Date(tick).getUTCDate())).toEqual([
      1, 22,
    ]);
  });

  it('thins a time axis whose ticks d3 gives too many of', () => {
    const start = Date.UTC(2026, 11, 1, 8);
    const scale = makeScale({
      type: 'datetime',
      domain: [start, start + 11 * HOUR],
      range: [0, 880],
      timeZone: 'UTC',
    });
    // d3 marks every hour here (12 ticks) for 8 asked; every other hour is kept.
    expect(scale.ticks(8).map((tick) => new Date(tick).getUTCHours())).toEqual([
      8, 10, 12, 14, 16, 18,
    ]);
  });

  it('marks each category once, thinned when they are too many', () => {
    const scale = makeScale({
      type: 'category',
      domain: [-0.5, 9.5],
      range: [0, 500],
    });
    expect(scale.ticks(10)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(scale.ticks(5)).toEqual([0, 2, 4, 6, 8]);
    expect(scale.at(0)).toBe(25);
  });
});

describe('valueDomain', () => {
  it('runs from the least value to the greatest, at round ticks', () => {
    expect(
      valueDomain({
        type: 'linear',
        values: [3, 47],
        hasBaseline: false,
        tickCount: 5,
      }),
    ).toEqual([0, 50]);
  });

  it('keeps zero in view for a series drawn from it', () => {
    expect(
      valueDomain({
        type: 'linear',
        values: [40, 47],
        hasBaseline: true,
        tickCount: 5,
      }),
    ).toEqual([0, 50]);
    expect(
      valueDomain({
        type: 'linear',
        values: [40, 47],
        hasBaseline: false,
        tickCount: 5,
      })[0],
    ).toBeGreaterThan(0);
  });

  it('keeps an end the app sets exactly where it sets it', () => {
    expect(
      valueDomain({
        type: 'linear',
        values: [97.2, 99.6],
        hasBaseline: false,
        min: 90,
        max: 100,
        tickCount: 5,
      }),
    ).toEqual([90, 100]);
  });

  it('gives one value alone room on both sides', () => {
    const [low, high] = valueDomain({
      type: 'linear',
      values: [5, 5],
      hasBaseline: false,
      tickCount: 5,
    });
    expect(low).toBeLessThan(5);
    expect(high).toBeGreaterThan(5);
  });

  it('runs a logarithmic axis between powers of ten around its positive values', () => {
    expect(
      valueDomain({
        type: 'logarithmic',
        values: [0, 2500, 7_200_000],
        hasBaseline: false,
        tickCount: 5,
      }),
    ).toEqual([1000, 10_000_000]);
  });

  it('keeps an empty plot framed', () => {
    expect(
      valueDomain({
        type: 'linear',
        values: [],
        hasBaseline: false,
        tickCount: 5,
      }),
    ).toEqual([0, 1]);
    expect(
      valueDomain({
        type: 'logarithmic',
        values: [],
        hasBaseline: false,
        tickCount: 5,
      }),
    ).toEqual([1, 10]);
  });
});

describe('positionDomain', () => {
  it('runs from the first x to the last when no column is drawn', () => {
    expect(
      positionDomain({ type: 'linear', positions: [2, 9, 5], slot: 0 }),
    ).toEqual([2, 9]);
  });

  it('widens an end the app sets only where a column would cross it', () => {
    const domainOf = (
      type: 'linear' | 'category' | 'logarithmic',
      columns: readonly number[],
      min: number,
      max: number,
    ) =>
      positionDomain({
        type,
        positions: [0, 1, 2, 3, 4],
        columns,
        slot: 1,
        min,
        max,
      });
    expect(domainOf('linear', [0, 1, 2, 3], 1, 3.75)).toEqual([0.5, 3.75]);
    // A line reaches the ends here, and no column does.
    expect(domainOf('linear', [2, 3], 0, 4)).toEqual([0, 4]);
    expect(domainOf('linear', [0, 1], 10, 20)).toEqual([10, 20]);
    expect(domainOf('category', [0, 1, 2, 3, 4], 1, 3)).toEqual([0.5, 3.5]);
    expect(domainOf('logarithmic', [1, 2, 3], 1, 3)).toEqual([1, 3]);
  });

  it('widens by half a column slot, so the outer columns stand whole', () => {
    expect(
      positionDomain({ type: 'linear', positions: [0, 10], slot: 2 }),
    ).toEqual([-1, 11]);
  });

  it('centers each category in its band', () => {
    expect(
      positionDomain({ type: 'category', positions: [0, 1, 2], slot: 1 }),
    ).toEqual([-0.5, 2.5]);
    expect(
      positionDomain({
        type: 'category',
        positions: [0],
        categoryCount: 4,
        slot: 1,
      }),
    ).toEqual([-0.5, 3.5]);
  });

  it('gives one time alone an hour on each side', () => {
    const at = Date.UTC(2026, 11, 28, 12);
    expect(
      positionDomain({ type: 'datetime', positions: [at], slot: 0 }),
    ).toEqual([at - HOUR, at + HOUR]);
  });
});

describe('columnSlot', () => {
  it('is the least distance between neighboring x values', () => {
    expect(columnSlot([0, 10, 12, 30], 'linear')).toBe(2);
  });

  it('is a category for a category axis, and an hour for one time alone', () => {
    expect(columnSlot([0, 1, 2], 'category')).toBe(1);
    expect(columnSlot([Date.UTC(2026, 0, 1)], 'datetime')).toBe(HOUR);
  });

  it('is 0 with no column', () => {
    expect(columnSlot([], 'linear')).toBe(0);
  });
});

describe('stepTicks', () => {
  const DAY = 24 * 3_600_000;
  const start = Date.UTC(2026, 11, 27, 12);
  const end = Date.UTC(2026, 11, 30, 12);

  it('steps every multiple of the interval in UTC', () => {
    expect(stepTicks({ domain: [start, end], interval: DAY })).toEqual([
      Date.UTC(2026, 11, 28),
      Date.UTC(2026, 11, 29),
      Date.UTC(2026, 11, 30),
    ]);
  });

  it("steps from the zone's own midnights, five hours behind UTC", () => {
    const behind = () => -5 * 3_600_000;
    expect(
      stepTicks({ domain: [start, end], interval: DAY, offsetAt: behind }),
    ).toEqual([
      Date.UTC(2026, 11, 28, 5),
      Date.UTC(2026, 11, 29, 5),
      Date.UTC(2026, 11, 30, 5),
    ]);
  });

  it("steps from the zone's own hours, half an hour off UTC's", () => {
    const ahead = () => 5.5 * 3_600_000;
    const from = Date.UTC(2026, 11, 28, 0, 10);
    expect(
      stepTicks({
        domain: [from, from + 2 * 3_600_000],
        interval: 3_600_000,
        offsetAt: ahead,
      }),
    ).toEqual([Date.UTC(2026, 11, 28, 0, 30), Date.UTC(2026, 11, 28, 1, 30)]);
  });

  it("keeps to the zone's midnight across a change of its clock", () => {
    // An hour ahead of UTC, then two from midday on Dec 28, as a clock put forward.
    const changes = (time: number) =>
      time >= Date.UTC(2026, 11, 28, 12) ? 2 * 3_600_000 : 3_600_000;
    expect(
      stepTicks({ domain: [start, end], interval: DAY, offsetAt: changes }),
    ).toEqual([
      Date.UTC(2026, 11, 27, 23),
      Date.UTC(2026, 11, 28, 22),
      Date.UTC(2026, 11, 29, 22),
    ]);
  });
});
