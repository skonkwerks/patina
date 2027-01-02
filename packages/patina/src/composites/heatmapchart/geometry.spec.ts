import { describe, expect, it } from 'vitest';

import { boxOf, fitsValues, nameStep, spotAt, stepSpot } from './geometry.js';

const GRID = {
  width: 400,
  height: 100,
  rows: 2,
  columns: 4,
  isRightToLeft: false,
};
const RTL = { ...GRID, isRightToLeft: true };
const key = (name: string, ctrlKey = false) => ({ key: name, ctrlKey });

describe('the place of a cell', () => {
  it('is found again from a point in its box', () => {
    for (const grid of [GRID, RTL]) {
      const box = boxOf(grid, { row: 1, column: 3 });
      expect(spotAt(grid, box.x + 5, box.y + 5)).toEqual({ row: 1, column: 3 });
    }
    expect(boxOf(RTL, { row: 0, column: 0 }).x).toBe(301);
    expect(spotAt(GRID, 400, 10)).toBeUndefined();
    expect(spotAt(GRID, 10, -1)).toBeUndefined();
  });
});

describe('the keys', () => {
  it('move a cell at a time and stop at the edges', () => {
    const from = { row: 0, column: 1 };
    expect(stepSpot(from, GRID, key('ArrowRight'))?.column).toBe(2);
    expect(stepSpot(from, RTL, key('ArrowRight'))?.column).toBe(0);
    expect(stepSpot(from, GRID, key('ArrowDown'))?.row).toBe(1);
    expect(stepSpot(from, GRID, key('ArrowUp'))).toEqual(from);
    expect(stepSpot(from, GRID, key('End'))).toEqual({ row: 0, column: 3 });
    expect(stepSpot(from, GRID, key('End', true))).toEqual({
      row: 1,
      column: 3,
    });
    expect(stepSpot(undefined, GRID, key('ArrowDown'))).toEqual({
      row: 0,
      column: 0,
    });
    expect(stepSpot(from, GRID, key('a'))).toBeUndefined();
  });
});

describe('the words that fit', () => {
  it('thins the names of narrow columns', () => {
    expect(nameStep(['09:00', '10:00'], 50)).toBe(1);
    expect(nameStep(['09:00', '10:00'], 24)).toBe(2);
  });

  it('writes the values only in cells with room for the longest', () => {
    expect(fitsValues(['1,204'], { width: 40, height: 30 })).toBe(true);
    expect(fitsValues(['1,204'], { width: 30, height: 30 })).toBe(false);
    expect(fitsValues(['1'], { width: 30, height: 12 })).toBe(false);
  });
});
