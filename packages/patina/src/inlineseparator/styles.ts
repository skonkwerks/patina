import { tv } from 'tailwind-variants';

/**
 * The look of the mark between items on one line, in one place: a change here changes every one,
 * `InlineMetadata`'s included. The mark takes the size of the text it stands in and the muted text
 * color of the layer it stands on, since it separates and says nothing, with the same space on both
 * sides. A new mark is a variant here and its character in `MARKS`.
 */
export const inlineSeparatorStyles = tv({
  base: 'mx-2 shrink-0',
  variants: {
    mark: {
      pipe: '',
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
