import { describe, expect, it } from 'vitest';

import { makeScale } from './scale.js';
import { zoneAt, zoneRegions } from './zones.js';

const x = makeScale({ type: 'linear', domain: [0, 4], range: [0, 400] });
const y = makeScale({ type: 'linear', domain: [0, 10], range: [100, 0] });

describe('zoneRegions', () => {
  it('runs each zone from the previous value to its own, then the series style', () => {
    const regions = zoneRegions(
      [
        { value: 1, style: 'a' },
        { value: 3, style: 'b' },
      ],
      x,
      400,
    );
    expect(regions).toEqual([
      { from: 0, to: 100, style: 'a' },
      { from: 100, to: 300, style: 'b' },
      { from: 300, to: 400, style: undefined },
    ]);
  });

  it('ends at a zone with no value', () => {
    expect(
      zoneRegions([{ value: 2, style: 'a' }, { style: 'b' }], x, 400),
    ).toEqual([
      { from: 0, to: 200, style: 'a' },
      { from: 200, to: 400, style: 'b' },
    ]);
  });

  it('measures a vertical zone from the foot up', () => {
    expect(zoneRegions([{ value: 5, style: 'low' }], y, 100)).toEqual([
      { from: 50, to: 100, style: 'low' },
      { from: 0, to: 50, style: undefined },
    ]);
  });
});

describe('zoneAt', () => {
  it('finds the zone a value falls in, below its value', () => {
    const zones = [{ value: 99, style: 'warning' }];
    expect(zoneAt(zones, 98.2)).toBe('warning');
    expect(zoneAt(zones, 99)).toBeUndefined();
    expect(zoneAt([...zones, { style: 'rest' }], 99.5)).toBe('rest');
  });
});
