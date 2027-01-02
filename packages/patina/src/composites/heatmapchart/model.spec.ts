import { describe, expect, it } from 'vitest';

import { toModel } from './model.js';

const series = {
  name: 'Orders',
  data: [
    { x: '10', y: 'Mon', value: 4 },
    { x: '09', y: 'Mon', value: 0 },
    { x: '10', y: 'Tue', value: Number.NaN },
  ],
};

describe('toModel', () => {
  it('fills the grid, in the order of the data or of the categories', () => {
    const model = toModel(series, undefined, undefined);
    expect(model.columns.map(({ id }) => id)).toEqual(['10', '09']);
    expect(model.cells.map((row) => row.map(({ value }) => value))).toEqual([
      [4, 0],
      [null, null],
    ]);
    expect(model.values).toEqual([4, 0]);
    const ordered = toModel(
      series,
      { categories: ['09', '10'], valueFormatter: (hour) => `${hour}:00` },
      undefined,
    );
    expect(ordered.columns.map(({ label }) => label)).toEqual([
      '09:00',
      '10:00',
    ]);
    expect(ordered.warnings).toEqual([]);
  });

  it('warns of a cell outside the categories and of one given twice', () => {
    const outside = toModel(series, { categories: ['10'] }, undefined);
    expect(outside.warnings).toHaveLength(1);
    const twice = {
      ...series,
      data: [...series.data, { x: '10', y: 'Mon', value: 7 }],
    };
    const model = toModel(twice, undefined, undefined);
    expect(model.warnings).toHaveLength(1);
    expect(model.cells[0]?.[0]?.value).toBe(7);
  });
});
