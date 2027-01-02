import { describe, expect, it } from 'vitest';

import { lookOf } from './looks.js';

describe('lookOf', () => {
  it('leaves out the state and the id, and keeps the rest', () => {
    const renderProps = { id: 'a', state: { rows: [1, 2] }, isSelected: true };
    expect(lookOf(renderProps)).toEqual({ isSelected: true });
  });
});
