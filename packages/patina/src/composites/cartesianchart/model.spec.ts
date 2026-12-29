import { describe, expect, it } from 'vitest';

import { toModel } from './model.js';
import type { CartesianChartLineSeries } from './types.js';

const line = (
  name: string,
  extra: Partial<CartesianChartLineSeries> = {},
): CartesianChartLineSeries => ({
  type: 'line',
  name,
  data: [1, 2, 3],
  ...extra,
});

describe('toModel', () => {
  it('gives the palette to the series in order, skipping thresholds', () => {
    const models = toModel([
      line('a'),
      { type: 'y-threshold', name: 'Target', value: 2 },
      line('b'),
    ]);
    expect(models.map((model) => model.color)).toEqual([
      'var(--patina-clr-chart-1)',
      'currentColor',
      'var(--patina-clr-chart-2)',
    ]);
  });

  it('keeps an app color, and does not spend a palette color on it', () => {
    const models = toModel([line('a', { color: '#123456' }), line('b')]);
    expect(models.map((model) => model.color)).toEqual([
      '#123456',
      'var(--patina-clr-chart-1)',
    ]);
  });

  it('links a band to a line listed after it: its color, its legend item', () => {
    const models = toModel([
      {
        type: 'arearange',
        name: 'band',
        linkedTo: 'p50',
        data: [{ low: 1, high: 2 }],
      },
      line('p50 line', { id: 'p50' }),
      line('p95'),
    ]);
    expect(models[0]?.color).toBe('var(--patina-clr-chart-1)');
    expect(models[0]?.legendKey).toBe('p50');
    expect(models[2]?.color).toBe('var(--patina-clr-chart-2)');
  });

  it('shows a band between two lines with both, in the color of the first', () => {
    const [band] = toModel([
      {
        type: 'arearange',
        name: 'band',
        linkedTo: ['p50', 'p95'],
        data: [{ low: 1, high: 2 }],
      },
      line('p95'),
      line('p50'),
    ]);
    expect(band?.shownWith).toEqual(['p50', 'p95']);
    expect(band?.color).toBe('var(--patina-clr-chart-2)');
  });

  it('leaves out a band one of whose lines is not in the chart, and what follows it', () => {
    const models = toModel([
      {
        type: 'arearange',
        name: 'band',
        linkedTo: ['gone', 'p50'],
        data: [{ low: 1, high: 2 }],
      },
      line('edge', { linkedTo: 'band' }),
      line('p50'),
    ]);
    expect(models.map(({ name, color }) => [name, color])).toEqual([
      ['p50', 'var(--patina-clr-chart-1)'],
    ]);
  });

  it('shows what follows a band with both of its lines', () => {
    const models = toModel([
      line('p50'),
      line('p95'),
      {
        type: 'arearange',
        name: 'band',
        linkedTo: ['p50', 'p95'],
        data: [{ low: 1, high: 2 }],
      },
      line('edge', { linkedTo: ':previous' }),
    ]);
    expect(models[3]?.shownWith).toEqual(['p50', 'p95']);
  });

  it('shows a band and a line that are linked to each other by mistake', () => {
    const models = toModel([
      line('p50'),
      line('p95', { linkedTo: 'band' }),
      {
        type: 'arearange',
        name: 'band',
        linkedTo: ['p50', 'p95'],
        data: [{ low: 1, high: 2 }],
      },
    ]);
    expect(models.map((model) => model.shownWith)).toEqual([
      ['p50'],
      ['p50'],
      ['p50'],
    ]);
    // Two lines that name each other keep a legend item each.
    const pair = toModel([
      line('a', { linkedTo: 'b' }),
      line('b', { linkedTo: 'a' }),
    ]);
    expect(pair.map((model) => model.shownWith)).toEqual([['a'], ['b']]);
    expect(pair.map((model) => model.legendKey)).toEqual(['a', 'b']);
  });

  it('follows the series before it with `:previous`', () => {
    const models = toModel([line('a'), line('b', { linkedTo: ':previous' })]);
    expect(models[1]?.legendKey).toBe('a');
    expect(models[1]?.color).toBe(models[0]?.color);
  });

  it('never repeats a palette color past the eighth series', () => {
    const models = toModel(
      Array.from({ length: 9 }, (_, index) => line(String(index))),
    );
    expect(new Set(models.slice(0, 8).map((model) => model.color)).size).toBe(
      8,
    );
    expect(models[8]?.color).toBe('currentColor');
  });

  it('stands a value alone at its index, and keeps a gap a gap', () => {
    const [model] = toModel([line('a', { data: [5, null, { x: 9, y: 7 }] })]);
    expect(model?.points).toEqual([
      { x: 0, y: 5 },
      { x: 1, y: null },
      { x: 9, y: 7 },
    ]);
  });
});
