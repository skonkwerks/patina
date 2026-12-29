import { tv } from 'tailwind-variants';

/**
 * A group of stats, a description list (`dl`), in one of three layouts. `grid`: independent
 * figures of equal weight in a row that wraps, each stat at least as wide as its content, so a
 * figure keeps its size and a stat that does not fit goes on to the next line; the stats on a line
 * share its width and take its height, so the dividers on a line are one height. A divider stands
 * in the gap before each stat, and the first stat's on each line,
 * which stands outside the group, is clipped away (`overflow-x-clip`), so none stands at the start
 * edge. `list`: rows of a label and its value, a divider between, for the figures beside a lead
 * stat. `plain`: no layout of its own, for one stat or the caller's own arrangement.
 */
export const statGroupStyles = tv({
  base: '',
  variants: {
    layout: {
      grid: 'flex flex-wrap gap-x-10 overflow-x-clip',
      list: 'divide-y',
      plain: '',
    },
    layer: {
      canvas: 'divide-canvas-border',
      surface: 'divide-surface-border',
      overlay: 'divide-overlay-border',
    },
  },
  defaultVariants: { layout: 'grid', layer: 'surface' },
});

/**
 * One stat: its label, its value and an optional description, in the colors of the layer it
 * stands on. In a grid a stat is at least as wide as its content (`min-w-fit`), its label on one
 * line, so the values of the stats on a line stand in line; only a stat alone on a line narrower
 * than its label, as on a phone, wraps its label. A value is semibold with tabular figures, so
 * numbers line up; a zero or a missing value is muted, so the eye goes to what is there. A value too
 * long for the whole group breaks onto another line rather than leave it. Its size is relative to
 * its layout: `md` is a list's text size and a grid's or a lone stat's large figure, `sm` and `lg`
 * a step smaller and larger.
 */
export const statStyles = tv({
  slots: {
    root: '',
    // A word longer than the whole group (a label or a description can come from outside, such as
    // a field name, and a value can be long) breaks anywhere, which also keeps it from making its
    // stat wider than the group: `break-words` would leave the word whole in the stat's least width.
    label: 'min-w-0 wrap-anywhere',
    value: 'min-w-0 font-semibold wrap-anywhere tabular-nums',
    description: 'min-w-0 text-sm wrap-anywhere',
  },
  variants: {
    layout: {
      grid: {
        root: "relative flex min-w-fit flex-1 flex-col py-4 before:absolute before:inset-y-4 before:-start-5 before:w-px before:content-['']",
        label: 'font-semibold',
      },
      list: {
        root: 'flex flex-wrap items-baseline justify-between gap-x-4 py-2.5',
        label: 'text-sm',
      },
      plain: { label: 'text-sm' },
    },
    layer: {
      canvas: {
        label: 'text-canvas-foreground',
        value: 'text-canvas-foreground',
        description: 'text-canvas-foreground-muted',
      },
      surface: {
        label: 'text-surface-foreground',
        value: 'text-surface-foreground',
        description: 'text-surface-foreground-muted',
      },
      overlay: {
        label: 'text-overlay-foreground',
        value: 'text-overlay-foreground',
        description: 'text-overlay-foreground-muted',
      },
    },
    size: { sm: {}, md: {}, lg: {} },
    isMuted: { true: {}, false: {} },
  },
  compoundVariants: [
    // A value's size, relative to its layout.
    { layout: 'list', size: 'sm', class: { value: 'text-sm' } },
    { layout: 'list', size: 'md', class: { value: 'text-base' } },
    { layout: 'list', size: 'lg', class: { value: 'text-xl' } },
    { layout: ['grid', 'plain'], size: 'sm', class: { value: 'text-3xl' } },
    { layout: ['grid', 'plain'], size: 'md', class: { value: 'text-5xl' } },
    { layout: ['grid', 'plain'], size: 'lg', class: { value: 'text-6xl' } },
    // The divider, in a grid only: a `before:` class makes the pseudo-element in any layout, where
    // it would be one more item in a list's row.
    {
      layout: 'grid',
      layer: 'canvas',
      class: { root: 'before:bg-canvas-border' },
    },
    {
      layout: 'grid',
      layer: 'surface',
      class: { root: 'before:bg-surface-border' },
    },
    {
      layout: 'grid',
      layer: 'overlay',
      class: { root: 'before:bg-overlay-border' },
    },
    // Outside a grid the label is the quieter part, as in a list of figures.
    {
      layout: ['list', 'plain'],
      layer: 'canvas',
      class: { label: 'text-canvas-foreground-muted' },
    },
    {
      layout: ['list', 'plain'],
      layer: 'surface',
      class: { label: 'text-surface-foreground-muted' },
    },
    {
      layout: ['list', 'plain'],
      layer: 'overlay',
      class: { label: 'text-overlay-foreground-muted' },
    },
    {
      isMuted: true,
      layer: 'canvas',
      class: { value: 'text-canvas-foreground-muted' },
    },
    {
      isMuted: true,
      layer: 'surface',
      class: { value: 'text-surface-foreground-muted' },
    },
    {
      isMuted: true,
      layer: 'overlay',
      class: { value: 'text-overlay-foreground-muted' },
    },
  ],
  defaultVariants: {
    layout: 'plain',
    layer: 'surface',
    size: 'md',
    isMuted: false,
  },
});
