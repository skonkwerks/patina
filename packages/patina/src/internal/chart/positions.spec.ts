import { describe, expect, it } from 'vitest';

import {
  crosshairPositions,
  crosshairStep,
  nearestPosition,
} from './positions.js';

describe('crosshairPositions', () => {
  it('stops once at each x, in order', () => {
    expect(crosshairPositions([3, 1, 3, 2])).toEqual([1, 2, 3]);
  });
});

describe('nearestPosition', () => {
  it('finds the nearest position', () => {
    expect(nearestPosition([0, 10, 20], 4)).toBe(0);
    expect(nearestPosition([0, 10, 20], 6)).toBe(1);
    expect(nearestPosition([0, 10, 20], 99)).toBe(2);
    expect(nearestPosition([], 1)).toBe(-1);
  });
});

describe('crosshairStep', () => {
  it('moves with the arrows, Home, End and the page keys, and stops at the ends', () => {
    expect(crosshairStep(3, 10, 'ArrowRight')).toBe(4);
    expect(crosshairStep(3, 10, 'ArrowLeft')).toBe(2);
    expect(crosshairStep(9, 10, 'ArrowRight')).toBe(9);
    expect(crosshairStep(3, 10, 'Home')).toBe(0);
    expect(crosshairStep(3, 10, 'End')).toBe(9);
    expect(crosshairStep(3, 30, 'PageDown')).toBe(6);
  });

  it('follows time right to left', () => {
    expect(crosshairStep(3, 10, 'ArrowRight', true)).toBe(2);
    expect(crosshairStep(-1, 10, 'ArrowRight', true)).toBe(9);
  });
});
