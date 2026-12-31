import { tv } from 'tailwind-variants';

import { focusRing } from '../../internal/focus.js';

/**
 * A selection tray's parts: a title row, and under it one row of cards and empty places, which
 * scrolls sideways where it does not fit. A narrow tray shows the first empty place alone, so what
 * is picked keeps the room. `layer` is what the tray stands on: the page's shell (`surface`) or a
 * dialog (`overlay`).
 */
export const selectionTrayStyles = tv({
  slots: {
    tray: '@container border-t',
    header: 'flex items-center gap-2 px-4 py-2',
    title: 'flex min-w-0 flex-1 items-baseline gap-2 text-sm font-semibold',
    titleText: 'truncate',
    count: 'shrink-0 text-xs font-normal tabular-nums',
    chevron:
      'size-4 transition-transform group-data-expanded/tray:rotate-180 motion-reduce:transition-none',
    icon: 'size-4',
    panel:
      'h-(--disclosure-panel-height) overflow-clip motion-safe:transition-[height]',
    row: 'flex gap-2 overflow-x-auto px-4 pt-1 pb-3',
    cards: 'flex gap-2',
    picture:
      'flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-sm',
    name: 'line-clamp-2 min-w-0 flex-1 text-xs wrap-anywhere',
    place:
      'flex h-16 w-52 shrink-0 items-center justify-center rounded-md border border-dashed px-3 text-center text-xs not-first-of-type:hidden @3xl:not-first-of-type:flex',
  },
  variants: {
    layer: {
      surface: {
        tray: 'bg-surface border-surface-border text-surface-foreground',
        count: 'text-surface-foreground-muted',
        place: 'border-surface-border text-surface-foreground-muted',
      },
      overlay: {
        tray: 'bg-overlay border-overlay-border text-overlay-foreground',
        count: 'text-overlay-foreground-muted',
        place: 'border-overlay-border text-overlay-foreground-muted',
      },
    },
  },
  defaultVariants: { layer: 'surface' },
});

/** One picked item's card, which takes the focus: its picture, its name and its remove control. */
export const selectionTrayCardStyles = tv({
  extend: focusRing,
  base: 'flex h-16 w-52 shrink-0 cursor-default items-center gap-2 rounded-md border p-2',
  variants: {
    layer: {
      surface: 'border-surface-border',
      overlay: 'border-overlay-border',
    },
  },
  defaultVariants: { layer: 'surface' },
});
