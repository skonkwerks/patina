import { describe, expect, it } from 'vitest';

import { codeAfterEdit, codeIn } from './code.js';

describe('codeIn', () => {
  it.each([
    ['123-456', 'digits', '123456'],
    [' 12 34 ', 'digits', '1234'],
    ['G-482913', 'digits', '482913'],
    ['１２３', 'digits', '123'],
    ['١٢٣', 'digits', '123'],
    ['۷۸۹', 'digits', '789'],
    ['ab-3D é', 'alphanumeric', 'ab3D'],
  ] as const)('reads %j as %s', (text, characters, code) => {
    expect(codeIn(text, characters)).toBe(code);
  });
});

describe('codeAfterEdit', () => {
  it('keeps what fits of a long text', () => {
    expect(codeAfterEdit('12', '12345678', 6, 'digits')).toBe('123456');
  });
  it('keeps a complete code when a character is added', () => {
    expect(codeAfterEdit('123456', '9123456', 6, 'digits')).toBe('123456');
  });
  it('takes a whole new code over a complete one', () => {
    expect(codeAfterEdit('123456', '654321', 6, 'digits')).toBe('654321');
  });
});
