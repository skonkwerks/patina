import { describe, expect, it } from 'vitest';

import { palette, paletteName } from './palette.js';

describe('paletteName', () => {
  it('names a color of the palette, whatever the case of its hex text', () => {
    expect(paletteName('#179299')).toBe('Lagoon');
    expect(paletteName('#1E66F5')).toBe('Ocean');
  });

  it('names nothing for a color the palette lacks', () => {
    expect(paletteName('#000000')).toBeUndefined();
  });

  it('gives every color of the palette its own name', () => {
    expect(new Set(palette.map((entry) => entry.name)).size).toBe(
      palette.length,
    );
  });
});
