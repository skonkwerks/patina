import { tv } from 'tailwind-variants';
import { describe, expect, it } from 'vitest';

import { chipStyles } from './styles.js';

describe('chipStyles extended with tones of its own', () => {
  // The way the doc gives: the application's colors as further values of `tone`.
  const categoryChipStyles = tv({
    extend: chipStyles,
    variants: {
      tone: { pink: 'bg-hue-pink-tint/15 text-hue-pink border-transparent' },
    },
  });

  it("keeps the application's colors, with none of neutral's", () => {
    const classes = categoryChipStyles({ tone: 'pink' }).split(' ');
    expect(classes).toEqual(
      expect.arrayContaining([
        'border-transparent',
        'bg-hue-pink-tint/15',
        'text-hue-pink',
      ]),
    );
    expect(classes).not.toContain('bg-surface');
    expect(classes).not.toContain('text-surface-foreground');
    expect(classes).not.toContain('border-surface-border');
  });

  // What the doc warns against, checked so the warning stays true: a group of the application's
  // own comes before the extended `tone`, whose default `neutral` colors then win the merge.
  it("loses the application's colors in a variant group of its own", () => {
    const kindChipStyles = tv({
      extend: chipStyles,
      variants: {
        kind: { pink: 'bg-hue-pink-tint/15 text-hue-pink border-transparent' },
      },
    });
    const classes = kindChipStyles({ kind: 'pink' }).split(' ');
    expect(classes).not.toContain('bg-hue-pink-tint/15');
    expect(classes).toContain('bg-surface');
  });

  it('keeps the shape and the status tones', () => {
    expect(categoryChipStyles({ tone: 'error' })).toBe(
      chipStyles({ tone: 'error' }),
    );
  });
});
