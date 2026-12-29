import { describe, expect, it } from 'vitest';

import { toModel } from './model.js';
import { placedPoints, stackSeries } from './stack.js';
import type { CartesianChartSeries } from './types.js';

const stacked = (
  series: readonly CartesianChartSeries[],
  isFirstOnTop = true,
) => stackSeries(toModel(series), isFirstOnTop);
const endsOf = (...args: Parameters<typeof stacked>) =>
  stacked(...args).map((series) => placedPoints(series).map(({ y }) => y));

describe('stackSeries', () => {
  const two: readonly CartesianChartSeries[] = [
    { type: 'column', name: 'A', data: [1, 2] },
    { type: 'column', name: 'B', data: [10, 20] },
  ];

  it('stands the first series on top, or at the foot when it is not to be', () => {
    expect(endsOf(two)).toEqual([
      [11, 22],
      [10, 20],
    ]);
    expect(endsOf(two, false)).toEqual([
      [1, 2],
      [11, 22],
    ]);
  });

  it('stacks values below zero downward, apart from those above it', () => {
    const [a, b] = stacked([
      { type: 'column', name: 'A', data: [5, -5] },
      { type: 'column', name: 'B', data: [-3, -3] },
    ]);
    expect(a?.stack).toEqual([
      { x: 0, from: 0, to: 5, isOutermost: true },
      { x: 1, from: -3, to: -8, isOutermost: true },
    ]);
    expect(b?.stack).toEqual([
      { x: 0, from: 0, to: -3, isOutermost: true },
      { x: 1, from: 0, to: -3, isOutermost: false },
    ]);
  });

  it('gives a gap no room, and matches points by x, not by place', () => {
    expect(
      endsOf([
        { type: 'area', name: 'A', data: [{ x: 2, y: 1 }] },
        {
          type: 'area',
          name: 'B',
          data: [
            { x: 1, y: null },
            { x: 2, y: 4 },
          ],
        },
      ]),
    ).toEqual([[5], [null, 4]]);
  });

  it('stacks areas on areas and columns on columns, and leaves lines alone', () => {
    const [area, column, line] = stacked([
      { type: 'area', name: 'A', data: [1] },
      { type: 'column', name: 'B', data: [2] },
      { type: 'line', name: 'C', data: [3] },
    ]);
    expect(area?.stack?.[0]?.to).toBe(1);
    expect(column?.stack?.[0]?.to).toBe(2);
    expect(line?.stack).toBeUndefined();
  });

  it('stands an area on the line of the one under it, where that has no point', () => {
    const [top, under] = stacked([
      { type: 'area', name: 'A', data: [1, 1, 1] },
      {
        type: 'area',
        name: 'B',
        data: [
          { x: 0, y: 10 },
          { x: 2, y: 20 },
        ],
      },
    ]);
    expect(top?.stack?.map((span) => span.from)).toEqual([10, 15, 20]);
    expect(under?.points).toHaveLength(2);
  });

  it('stands an error bar on what its series stands on', () => {
    const [, bar] = stacked([
      { type: 'column', name: 'A', data: [5] },
      { type: 'errorbar', linkedTo: 'A', data: [{ low: 4, high: 6 }] },
      { type: 'column', name: 'B', data: [10] },
    ]);
    expect(bar?.placedRange).toEqual([{ x: 0, low: 14, high: 16 }]);
    expect(bar?.range).toEqual([{ x: 0, low: 4, high: 6 }]);
  });

  it('keeps each series’ own values', () => {
    expect(stacked(two)[0]?.points).toEqual(toModel(two)[0]?.points);
  });
});
