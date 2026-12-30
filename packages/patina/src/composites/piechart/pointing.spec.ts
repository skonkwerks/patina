import { describe, expect, it } from 'vitest';

import { stepSlice } from './pointing.js';

describe('stepSlice', () => {
  it('moves clockwise with Right and Down, back with Left and Up, and stops at the ends', () => {
    expect(stepSlice(0, 3, 'ArrowRight', false)).toBe(1);
    expect(stepSlice(2, 3, 'ArrowDown', false)).toBe(2);
    expect(stepSlice(2, 3, 'ArrowLeft', false)).toBe(1);
    expect(stepSlice(0, 3, 'ArrowUp', false)).toBe(0);
  });

  it('swaps Left and Right, not Up and Down, in a right-to-left layout', () => {
    expect(stepSlice(0, 3, 'ArrowLeft', true)).toBe(1);
    expect(stepSlice(1, 3, 'ArrowRight', true)).toBe(0);
    expect(stepSlice(0, 3, 'ArrowDown', true)).toBe(1);
  });

  it('goes to the ends, starts from the first, and leaves other keys alone', () => {
    expect(stepSlice(1, 3, 'Home', false)).toBe(0);
    expect(stepSlice(1, 3, 'End', false)).toBe(2);
    expect(stepSlice(-1, 3, 'ArrowRight', false)).toBe(0);
    expect(stepSlice(1, 3, 'Tab', false)).toBeUndefined();
  });
});
