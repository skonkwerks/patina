import { describe, expect, it } from 'vitest';

import { shownOf, toLaneModels } from './model.js';
import { stopAfterKey, stopsOf } from './stops.js';

describe('stopsOf', () => {
  it('has each time something changes once, in order, but no end still to come', () => {
    const { models } = toLaneModels(
      [
        {
          type: 'lane',
          id: 'a',
          name: 'A',
          data: [
            { x: 1, y: 1 },
            { x: 5, y: 2 },
          ],
        },
        {
          type: 'interval',
          name: 'Reservation',
          lane: 'a',
          data: [{ start: 2, end: 5 }, { start: 3 }, { start: 4, end: 20 }],
        },
        { type: 'marker', name: 'Counted', data: [{ x: 7 }] },
      ],
      10,
      0,
    );
    const shown = shownOf(models, new Set(models.map((model) => model.key)));
    expect(stopsOf(shown, 10)).toEqual([1, 2, 3, 4, 5, 7]);
    expect(stopsOf(shown, undefined)).toEqual([1, 2, 3, 4, 5, 7, 20]);
  });
});

describe('stopAfterKey', () => {
  const stops = Array.from({ length: 21 }, (_, index) => index * 10);
  const from = (x: number | undefined, key: string, isRightToLeft = false) =>
    stopAfterKey(stops, x, key, isRightToLeft);

  it('goes forward by Right and Down, back by Left and Up, and stops at the ends', () => {
    expect(from(50, 'ArrowRight')).toBe(60);
    expect(from(50, 'ArrowDown')).toBe(60);
    expect(from(50, 'ArrowLeft')).toBe(40);
    expect(from(50, 'ArrowUp')).toBe(40);
    expect(from(200, 'ArrowRight')).toBe(200);
    expect(from(0, 'ArrowLeft')).toBe(0);
  });

  it('follows time where it runs right to left', () => {
    expect(from(50, 'ArrowLeft', true)).toBe(60);
    expect(from(50, 'ArrowRight', true)).toBe(40);
    expect(from(50, 'ArrowDown', true)).toBe(60);
  });

  it('goes to the ends, and a tenth at a time', () => {
    expect(from(50, 'Home')).toBe(0);
    expect(from(50, 'End')).toBe(200);
    expect(from(50, 'PageDown')).toBe(70);
    expect(from(50, 'PageUp')).toBe(30);
  });

  it('steps from between two stops, back past the one whose values it shows', () => {
    expect(from(55, 'ArrowRight')).toBe(60);
    expect(from(55, 'ArrowLeft')).toBe(40);
    expect(from(5, 'ArrowLeft')).toBeUndefined();
  });

  it('goes only forward from before the first stop', () => {
    expect(from(-5, 'ArrowRight')).toBe(0);
    expect(from(-5, 'ArrowLeft')).toBeUndefined();
    expect(from(-5, 'ArrowLeft', true)).toBe(0);
  });

  it('leaves every other key alone', () => {
    expect(from(50, 'a')).toBeUndefined();
    expect(stopAfterKey([], undefined, 'End', false)).toBeUndefined();
  });
});
