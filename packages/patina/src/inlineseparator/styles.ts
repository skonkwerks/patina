import { tv } from 'tailwind-variants';

/**
 * The look of the mark between items on one line, in one place: a change here changes every one,
 * `InlineMetadata`'s included. The mark takes the size of the text it stands in and the muted text
 * color of the layer it stands on, since it separates and says nothing. It brings no space of its
 * own: the line it stands in lays it out. A new mark is a variant here and, unless it is drawn, its
 * character in `MARKS`.
 */
export const inlineSeparatorStyles = tv({
  // The plain arrow over it, not text's cursor: there is nothing to select or press.
  base: 'shrink-0 cursor-default',
  variants: {
    mark: {
      // A drawn line, not the character, which a font makes taller than its letters: about as tall
      // as a capital, so it keeps clear of the line's top and bottom. A border, which forced colors
      // keep, where they drop a background.
      pipe: 'inline-block h-[0.9em] border-s border-current align-[-0.1em]',
      // A middle dot is faint at the size of small text.
      dot: 'font-bold',
      dash: '',
      slash: '',
    },
    layer: {
      canvas: 'text-canvas-foreground-muted',
      surface: 'text-surface-foreground-muted',
      overlay: 'text-overlay-foreground-muted',
    },
  },
  defaultVariants: { mark: 'pipe', layer: 'surface' },
});
