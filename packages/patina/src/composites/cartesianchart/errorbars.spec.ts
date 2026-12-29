import { describe, expect, it } from 'vitest';

import { bubbleEnds } from './bubbles.js';
import { toModel } from './model.js';
import type { CartesianChartSeries } from './types.js';
import { valuesAt } from './values.js';

const rangesAt = (series: readonly CartesianChartSeries[], x: number) =>
  valuesAt(toModel(series), x, [x]).map(({ item }) =>
    (item.errorRanges ?? []).map(({ low, high }) => [low, high]),
  );

describe('error bars', () => {
  it('may share a name, and each belongs to its own series', () => {
    const models = toModel([
      { type: 'column', name: 'A', data: [1] },
      {
        type: 'errorbar',
        name: '95% interval',
        linkedTo: ':previous',
        data: [{ low: 0, high: 2 }],
      },
      { type: 'column', name: 'B', data: [5] },
      {
        type: 'errorbar',
        name: '95% interval',
        linkedTo: ':previous',
        data: [{ low: 4, high: 6 }],
      },
    ]);
    expect(new Set(models.map((model) => model.key)).size).toBe(4);
    expect(models.map((model) => model.errors.length)).toEqual([1, 0, 1, 0]);
  });

  it('stand on the series before them, past another error bar', () => {
    expect(
      rangesAt(
        [
          { type: 'line', name: 'A', data: [1] },
          {
            type: 'errorbar',
            linkedTo: ':previous',
            data: [{ low: 0, high: 2 }],
          },
          {
            type: 'errorbar',
            linkedTo: ':previous',
            data: [{ low: -1, high: 3 }],
          },
        ],
        0,
      ),
    ).toEqual([
      [
        [0, 2],
        [-1, 3],
      ],
    ]);
  });

  it('are left out with no series to stand on, and take no color', () => {
    const models = toModel([
      { type: 'errorbar', linkedTo: 'Gone', data: [{ low: 0, high: 2 }] },
      { type: 'line', name: 'A', data: [1] },
    ]);
    expect(models.map(({ name, color }) => [name, color])).toEqual([
      ['A', 'var(--patina-clr-chart-1)'],
    ]);
  });

  it('go to a scatter’s points at one x in order', () => {
    expect(
      rangesAt(
        [
          {
            type: 'scatter',
            name: 'A',
            data: [
              { x: 1, y: 10 },
              { x: 1, y: 20 },
            ],
          },
          {
            type: 'errorbar',
            linkedTo: 'A',
            data: [
              { x: 1, low: 8, high: 12 },
              { x: 1, low: 17, high: 23 },
            ],
          },
        ],
        1,
      ),
    ).toEqual([[[8, 12]], [[17, 23]]]);
  });
});

describe('bubbleEnds', () => {
  it('leaves the same room at both ends, in powers of ten on a log axis', () => {
    // 28px of 256px at each end leaves 200px for the values.
    expect(bubbleEnds([0, 200], 256, 'linear')).toEqual([-28, 228]);
    const [low = 0, high = 0] = bubbleEnds([100, 10_000], 256, 'logarithmic');
    expect(Math.log10(low)).toBeCloseTo(2 - 0.28);
    expect(Math.log10(high)).toBeCloseTo(4 + 0.28);
  });
});
