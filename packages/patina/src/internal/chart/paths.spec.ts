import { describe, expect, it } from 'vitest';

import {
  columnPlace,
  isolatedPoints,
  linearPlace,
  linePath,
  rangePath,
} from './paths.js';
import { makeScale } from './scale.js';

const x = makeScale({ type: 'linear', domain: [0, 4], range: [0, 400] });
const y = makeScale({ type: 'linear', domain: [0, 10], range: [100, 0] });
const log = makeScale({
  type: 'logarithmic',
  domain: [1, 100],
  range: [100, 0],
});

/** How many separate runs a path has: one `M` starts each. */
const runs = (path: string) => path.split('M').length - 1;

describe('linePath', () => {
  it('draws one run through standing points', () => {
    expect(
      runs(
        linePath(
          [
            { x: 0, y: 1 },
            { x: 1, y: 2 },
            { x: 2, y: 3 },
          ],
          x,
          y,
        ),
      ),
    ).toBe(1);
  });

  it('breaks at a gap, never drawing it as zero', () => {
    const path = linePath(
      [
        { x: 0, y: 1 },
        { x: 1, y: 2 },
        { x: 2, y: null },
        { x: 3, y: 4 },
        { x: 4, y: 5 },
      ],
      x,
      y,
    );
    expect(runs(path)).toBe(2);
    expect(path).not.toContain(',100');
  });

  it('breaks at a value a logarithmic axis cannot hold', () => {
    const path = linePath(
      [
        { x: 0, y: 10 },
        { x: 1, y: 20 },
        { x: 2, y: 0 },
        { x: 3, y: 40 },
        { x: 4, y: 50 },
      ],
      x,
      log,
    );
    expect(runs(path)).toBe(2);
  });
});

describe('rangePath', () => {
  it('breaks where either end of the band is missing', () => {
    const path = rangePath(
      [
        { x: 0, low: 1, high: 3 },
        { x: 1, low: 2, high: 4 },
        { x: 2, low: null, high: 4 },
        { x: 3, low: 1, high: 5 },
        { x: 4, low: 2, high: 6 },
      ],
      x,
      y,
    );
    expect(runs(path)).toBe(2);
  });
});

describe('isolatedPoints', () => {
  it('finds the points with no standing neighbor', () => {
    expect(
      isolatedPoints(
        [
          { x: 0, y: 1 },
          { x: 1, y: null },
          { x: 2, y: 3 },
          { x: 3, y: 4 },
        ],
        x,
        y,
      ),
    ).toEqual([{ x: 0, y: 1 }]);
  });

  it('finds the one point of a series with one', () => {
    expect(isolatedPoints([{ x: 2, y: 3 }], x, y)).toEqual([{ x: 2, y: 3 }]);
  });
});

describe('columnPlace', () => {
  it('centers a group of columns in its slot', () => {
    const first = columnPlace(100, 2, 0);
    const second = columnPlace(100, 2, 1);
    expect(first.width).toBe(second.width);
    expect(first.offset + second.offset + second.width).toBeCloseTo(0);
  });

  it('keeps a column to 24 pixels in a wide slot', () => {
    expect(columnPlace(1000, 1, 0).width).toBe(24);
    expect(columnPlace(1000, 1, 0).offset).toBe(-12);
  });
});

describe('linearPlace', () => {
  it('maps a domain straight onto a range, reversed or not', () => {
    const place = linearPlace([0, 10], [100, 0]);
    expect(place.at(0)).toBe(100);
    expect(place.at(2.5)).toBe(75);
    expect(place.at(10)).toBe(0);
    expect(place.holds(Number.NaN)).toBe(false);
  });
});
