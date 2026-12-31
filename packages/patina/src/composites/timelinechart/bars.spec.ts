import { describe, expect, it } from 'vitest';

import { makeScale } from '../../internal/chart/scale.js';
import { barOf, barPaths } from './bars.js';
import { toTimelineModel } from './model.js';

const bar = (start: number, end: number, isReversed = false) => {
  const [row] = toTimelineModel({
    series: [
      {
        type: 'span',
        name: 'Runs',
        data: [{ id: 'a', name: 'A', start, end }],
      },
    ],
    rowOrder: 'series',
    now: 0,
    target: undefined,
  }).rows;
  const x = makeScale({
    type: 'datetime',
    domain: [0, 100],
    range: isReversed ? [110, 10] : [10, 110],
    timeZone: 'UTC',
  });
  const found = row && barOf(row, { x, from: 0, to: 100 }, 32);
  if (found === undefined) {
    throw new Error('No bar.');
  }
  return found;
};

describe('barOf', () => {
  it('cuts a bar at the ends of the range, with no edge there', () => {
    expect(bar(-50, 40)).toMatchObject({
      left: 10,
      right: 50,
      isLeftCut: true,
      isRightCut: false,
      endX: 50,
    });
    expect(bar(40, 200)).toMatchObject({
      right: 110,
      isRightCut: true,
      endX: undefined,
    });
    expect(bar(-50, 40, true)).toMatchObject({
      left: 70,
      right: 110,
      isRightCut: true,
      endX: 70,
    });
  });

  it('draws a short one 3 pixels wide, the way time runs, and inside the plot', () => {
    const ends = (start: number, isReversed?: boolean) => {
      const { left, right } = bar(start, start, isReversed);
      return [left, right];
    };
    expect(ends(50)).toEqual([60, 63]);
    expect(ends(100)).toEqual([107, 110]);
    expect(ends(50, true)).toEqual([57, 60]);
    expect(ends(100, true)).toEqual([10, 13]);
  });

  it('leaves the border open at a cut', () => {
    const { edge } = barPaths(bar(-50, 40), 0);
    // One arc at each corner of the end that stands.
    expect(edge.match(/A/g)).toHaveLength(2);
    expect(barPaths(bar(10, 40), 0).edge.match(/A/g)).toHaveLength(4);
  });
});
