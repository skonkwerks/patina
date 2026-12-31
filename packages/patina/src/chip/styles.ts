import { tv } from 'tailwind-variants';

/**
 * The one small rounded label. A status tone draws its text in the strong status color on a faint
 * tint of the same hue: 15% of it on the surface, mixed to an opaque color, so the row a chip stands
 * on, hovered or selected, never takes its words under 4.5:1, with a faint edge of the hue, so the
 * chip keeps its shape on a row of nearly its own color. `neutral` draws a plain surface chip with
 * a border, so a category reads as
 * a label and never as an action (the neutral button fill is not used). An application that needs
 * a chip in its own colors, such as one per category, adds them to `tone` itself, as further values
 * (`tv({ extend: chipStyles, variants: { tone: { pink: '...' } } })`, its border, background and
 * text colors from its own hue tokens, called with `tone: 'pink'`), never as a variant group of its
 * own: an extending style applies its own groups before the extended `tone`, whose default
 * `neutral` colors then come last, and the class merge drops the application's background, text
 * and border colors.
 *
 * A chip keeps its width beside the other things in a row, which give way first. Where the space
 * it stands in is narrower than its words, such as a small tile, it takes that space's width, its
 * words on one line ending with an ellipsis. It narrows no further than 3.75em, room for one
 * character and the ellipsis in any script, a full-width one included; in a space narrower than
 * that it keeps that width and stands past the space, as a chip with no words left would show its
 * color alone. The ellipsis is drawn by the words' own element (`chipLabelStyles`), so a chip of an
 * application's own puts its words in one, as `Chip` and `Tag` do; without it, a narrowed chip's
 * words run past its edge.
 */
export const chipStyles = tv({
  base: 'inline-flex max-w-[max(100%,3.75em)] min-w-0 shrink-0 items-center rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap',
  variants: {
    tone: {
      neutral: 'bg-surface text-surface-foreground border-surface-border',
      info: 'bg-[color-mix(in_srgb,--theme(--color-info-tint)_15%,--theme(--color-surface))] text-info border-info-tint/40',
      success:
        'bg-[color-mix(in_srgb,--theme(--color-success-tint)_15%,--theme(--color-surface))] text-success border-success-tint/40',
      warning:
        'bg-[color-mix(in_srgb,--theme(--color-warning-tint)_15%,--theme(--color-surface))] text-warning border-warning-tint/40',
      error:
        'bg-[color-mix(in_srgb,--theme(--color-error-tint)_15%,--theme(--color-surface))] text-error border-error-tint/40',
    },
  },
  defaultVariants: { tone: 'neutral' },
});

/**
 * A chip's words: one line, ended with an ellipsis where the chip is narrower than them. The whole
 * words stay in the page, so assistive technology reads them in full.
 */
export const chipLabelStyles = tv({ base: 'min-w-0 truncate' });
