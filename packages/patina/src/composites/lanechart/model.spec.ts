import { describe, expect, it } from 'vitest';

import { shownOf, toLaneModels, toMax, valueAt } from './model.js';
import type { LaneChartSeries } from './types.js';

const lane = (
  id: string,
  data: readonly { x: number; y: number | null }[] = [{ x: 0, y: 1 }],
) => ({ type: 'lane', id, name: id.toUpperCase(), data }) as const;

const modelsOf = (series: readonly LaneChartSeries[], now?: number) =>
  toLaneModels(series, now, 0);

describe('valueAt', () => {
  const steps = [
    { x: 10, y: 1 },
    { x: 20, y: null },
    { x: 30, y: 3 },
  ];
  it('is the last value at or before the time, unknown before the first and in a gap', () => {
    expect([5, 10, 19, 20, 29, 30, 99].map((x) => valueAt(steps, x))).toEqual([
      null,
      1,
      1,
      null,
      null,
      3,
      3,
    ]);
  });
});

describe('toMax', () => {
  it('has a number in force from the start, and steps in order', () => {
    expect(valueAt(toMax(8) ?? [], -1e9)).toBe(8);
    const steps = toMax([
      { x: 5, y: 2 },
      { x: 1, y: 9 },
    ]);
    expect([1, 5].map((x) => valueAt(steps ?? [], x))).toEqual([9, 2]);
  });
});

describe('toLaneModels', () => {
  it('sorts points, holds the last of those at one x, and says so', () => {
    const { models, warnings } = modelsOf([
      lane('a', [
        { x: 2, y: 5 },
        { x: 1, y: 1 },
        { x: 2, y: 6 },
      ]),
    ]);
    expect(models[0]).toMatchObject({
      steps: [
        { x: 1, y: 1 },
        { x: 2, y: 6 },
      ],
    });
    expect(warnings).toEqual(['LaneChart: "a" has points out of order.']);
  });

  it('takes the palette in the order of the lanes alone, and never repeats a color', () => {
    const { models, warnings } = modelsOf([
      { type: 'flow', name: 'Moved', data: [] },
      ...['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i'].map((id) => lane(id)),
      { type: 'marker', name: 'Counted', lane: 'b', data: [] },
    ]);
    expect(models.map((model) => model.color)).toEqual([
      'currentColor',
      ...[1, 2, 3, 4, 5, 6, 7, 8].map(
        (slot) => `var(--patina-clr-chart-${String(slot)})`,
      ),
      'currentColor',
      'var(--patina-clr-chart-2)',
    ]);
    expect(warnings).toHaveLength(1);
  });

  it('leaves out what is after now, and what names a lane there is not', () => {
    const { models, warnings } = modelsOf(
      [
        lane('a', [
          { x: 1, y: 1 },
          { x: 9, y: 2 },
        ]),
        lane('b'),
        {
          type: 'flow',
          name: 'Moved',
          data: [
            { x: 2, from: 'a', to: 'b', amount: 1 },
            { x: 3, from: 'a', to: 'nowhere', amount: 1 },
            { x: 4, from: 'a', to: 'a', amount: 1 },
            { x: 8, from: 'a', to: 'b', amount: 1 },
          ],
        },
        { type: 'interval', name: 'Reservation', lane: 'nowhere', data: [] },
      ],
      5,
    );
    expect(models.map((model) => model.key)).toEqual(['a', 'b', 'Moved']);
    expect(models[0]).toMatchObject({ steps: [{ x: 1, y: 1 }] });
    expect(models[2]).toMatchObject({ flows: [{ datum: { x: 2 } }] });
    expect(warnings).toHaveLength(5);
  });
});

describe('shownOf', () => {
  const { models } = modelsOf([
    lane('a'),
    lane('b'),
    lane('c'),
    {
      type: 'flow',
      id: 'moved',
      name: 'Moved',
      data: [
        { x: 1, from: 'a', to: 'b', amount: 1 },
        { x: 2, from: 'b', to: 'c', amount: 1 },
      ],
    },
    {
      type: 'interval',
      id: 'reserved',
      name: 'Reservation',
      lane: 'a',
      data: [],
    },
    { type: 'interval', id: 'holiday', name: 'Holiday', data: [] },
  ]);
  it('keeps a flow with one hidden lane, not one with both, nor a mark on a hidden lane', () => {
    const shown = shownOf(
      models,
      new Set(['c', 'moved', 'reserved', 'holiday']),
    );
    expect(shown.flows[0]?.flows.map(({ datum }) => datum.x)).toEqual([2]);
    expect(shown.intervals.map((model) => model.key)).toEqual(['holiday']);
  });
  it('shows nothing with no lane', () => {
    const shown = shownOf(models, new Set(['moved', 'holiday']));
    expect([shown.lanes, shown.flows, shown.intervals]).toEqual([[], [], []]);
  });
});
