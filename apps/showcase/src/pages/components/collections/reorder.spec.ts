import { describe, expect, it } from 'vitest';

import { moveItems } from './reorder.js';

const steps = ['a', 'b', 'c', 'd'].map((id) => ({ id }));
const ids = (items: readonly { id: string }[]) =>
  items.map((item) => item.id).join('');

describe('moveItems', () => {
  it('moves an item before the target', () => {
    expect(ids(moveItems(steps, new Set(['d']), 'b', 'before'))).toBe('adbc');
  });

  it('moves an item after the target', () => {
    expect(ids(moveItems(steps, new Set(['a']), 'c', 'after'))).toBe('bcad');
  });

  it('keeps several moved items together, in their order', () => {
    expect(ids(moveItems(steps, new Set(['d', 'a']), 'c', 'before'))).toBe(
      'badc',
    );
  });

  it('leaves the order as it was for a target it does not hold, or one that is moved', () => {
    expect(ids(moveItems(steps, new Set(['a']), 'z', 'after'))).toBe('abcd');
    expect(ids(moveItems(steps, new Set(['b']), 'b', 'after'))).toBe('abcd');
  });
});
