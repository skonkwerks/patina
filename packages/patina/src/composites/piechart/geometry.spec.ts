import { describe, expect, it } from 'vitest';

import {
  GAP,
  placeLabels,
  ringIn,
  sliceAt,
  slicesOf,
  tooltipPlacement,
} from './geometry.js';
import { toSegments } from './model.js';

const segmentsOf = (...values: number[]) =>
  toSegments(values.map((y, index) => ({ name: String(index), y }))).segments;
/** The rings at the chart's default height. */
const donut = ringIn(600, 240, 'donut');
const pie = ringIn(600, 240, 'pie');
const TURN = 2 * Math.PI;

describe('ringIn', () => {
  it('takes 60% of the smaller side, and a donut’s hole 80% of that', () => {
    expect(donut).toEqual({ x: 300, y: 120, radius: 72, hole: 72 * 0.8 });
    expect(pie.hole).toBe(0);
    expect(ringIn(100, 240, 'pie').radius).toBe(30);
  });
});

describe('slicesOf', () => {
  it('runs clockwise from the top in the order given, each as wide as its share', () => {
    const slices = slicesOf(segmentsOf(1, 2, 1), donut);
    expect(slices.map(({ start }) => start / TURN)).toEqual([0, 0.25, 0.75]);
    expect(slices.at(-1)?.end).toBeCloseTo(TURN);
  });

  it('shows at least 3px of a small slice after the gaps, taken from the largest', () => {
    for (const [ring, radius] of [
      [donut, donut.hole],
      [pie, pie.radius / 2],
    ] as const) {
      const [large, small, middle] = slicesOf(segmentsOf(9_000, 1, 999), ring);
      const arcOf = (slice: typeof small) =>
        slice === undefined ? 0 : (slice.end - slice.start) * radius - GAP;
      expect(arcOf(small)).toBeCloseTo(3);
      expect(small?.isLeast).toBe(true);
      expect((middle?.end ?? 0) - (middle?.start ?? 0)).toBeCloseTo(
        0.0999 * TURN,
      );
      expect(large?.isLeast).toBe(false);
      expect(middle?.end).toBeCloseTo(TURN);
    }
  });

  it('fills the turn with more slices than have room', () => {
    const slices = slicesOf(
      segmentsOf(...Array.from({ length: 200 }, () => 1)),
      donut,
    );
    expect(slices.at(-1)?.end).toBeCloseTo(TURN);
    expect(slices.every(({ start, end }) => end > start)).toBe(true);
  });
});

describe('sliceAt', () => {
  it('finds the slice under a point, and none in the hole or off the ring', () => {
    const slices = slicesOf(segmentsOf(1, 1), donut);
    const at = (x: number, y: number) =>
      sliceAt(slices, donut, x, y)?.segment.name;
    expect(at(300 + 65, 120)).toBe('0');
    expect(at(300 - 65, 120)).toBe('1');
    expect(at(300, 120)).toBeUndefined();
    expect(at(300 + 80, 120)).toBeUndefined();
    expect(
      sliceAt(slicesOf(segmentsOf(1, 1), pie), pie, 310, 120),
    ).toBeDefined();
  });
});

describe('tooltipPlacement', () => {
  it('opens away from the center', () => {
    expect(
      slicesOf(segmentsOf(1, 1, 1, 1), donut).map(tooltipPlacement),
    ).toEqual(['right bottom', 'right top', 'left top', 'left bottom']);
  });
});

describe('placeLabels', () => {
  const place = (values: number[], width: number, plotWidth = 600) => {
    const ring = ringIn(plotWidth, 240, 'donut');
    const slices = slicesOf(segmentsOf(...values), ring);
    const sizes = new Map(
      slices.map(({ segment }) => [segment.key, { width, height: 32 }]),
    );
    const places = placeLabels(slices, sizes, ring, {
      width: plotWidth,
      height: 240,
    });
    return slices.map(({ segment }) => places.get(segment.key));
  };

  it('stands right of the ring for its right half and left for its left', () => {
    const [right, left] = place([1, 1], 80);
    expect(right).toEqual({ left: 384, top: 104 });
    expect(left?.left).toBeCloseTo(216 - 80);
  });

  it('drops a label that would leave the plot', () => {
    expect(place([1, 1], 80, 240)).toEqual([null, null]);
  });

  it('keeps the larger slice’s label where two would overlap', () => {
    const [, second, third] = place([80, 4, 6], 80);
    expect(second).toBeNull();
    expect(third).not.toBeNull();
  });

  it('has no place for a label not measured yet', () => {
    const slices = slicesOf(segmentsOf(1), donut);
    expect(
      placeLabels(slices, new Map(), donut, { width: 600, height: 240 }).size,
    ).toBe(0);
  });
});
