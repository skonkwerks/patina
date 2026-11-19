import { describe, expect, it } from 'vitest';

import { editSwapReducer } from './editswap.js';

describe('editSwapReducer', () => {
  it('opens the editor from what is shown, and from just having left it', () => {
    expect(editSwapReducer('shown', 'EDIT')).toBe('editing');
    expect(editSwapReducer('left', 'EDIT')).toBe('editing');
  });

  it('remembers that the editor was left, until the opener has the focus', () => {
    expect(editSwapReducer('editing', 'LEAVE')).toBe('left');
    expect(editSwapReducer('left', 'OPENER_FOCUSED')).toBe('shown');
  });

  it('ignores the opener taking the focus at any other time', () => {
    expect(editSwapReducer('shown', 'OPENER_FOCUSED')).toBe('shown');
    expect(editSwapReducer('editing', 'OPENER_FOCUSED')).toBe('editing');
  });
});
