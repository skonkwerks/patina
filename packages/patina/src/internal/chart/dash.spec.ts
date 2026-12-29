import { describe, expect, it } from 'vitest';

import { dashArray } from './dash.js';

describe('dashArray', () => {
  it('draws a solid line with no pattern', () => {
    expect(dashArray('Solid', 2)).toBeUndefined();
  });

  it('shortens each dash and widens each space by the line width, for its round caps', () => {
    expect(dashArray('Dash', 2)).toBe('6 8');
    expect(dashArray('Dot', 2)).toBe('0.001 8');
  });
});
