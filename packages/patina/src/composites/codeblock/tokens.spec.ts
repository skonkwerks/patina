import { describe, expect, it } from 'vitest';

import { createShikiHighlight } from './shiki.js';
import { plainLines } from './tokens.js';

describe('plainLines', () => {
  it('leaves out the line break at the end, and keeps empty lines', () => {
    expect(plainLines('a\n\nb\r\nc\n')).toEqual([
      [{ text: 'a' }],
      [{ text: '' }],
      [{ text: 'b' }],
      [{ text: 'c' }],
    ]);
  });
});

describe('createShikiHighlight', () => {
  it('gives no lines for a language that is not loaded', () => {
    const highlight = createShikiHighlight({
      getLoadedLanguages: () => ['css'],
      loadThemeSync: () => undefined,
      codeToTokensBase: () => [],
    });
    expect(highlight('a', 'tsx')).toBeUndefined();
    expect(highlight('a', undefined)).toBeUndefined();
    expect(highlight('a', 'css')).toEqual([]);
  });

  it('leaves out the line break at the end, as code without colors does', () => {
    const highlight = createShikiHighlight({
      getLoadedLanguages: () => ['css'],
      loadThemeSync: () => undefined,
      codeToTokensBase: (code) =>
        code.split('\n').map((content) => [{ content }]),
    });
    expect(highlight('a\nb\n', 'css')).toEqual(plainLines('a\nb\n'));
  });
});
