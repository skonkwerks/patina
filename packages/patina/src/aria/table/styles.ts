import { tv } from 'tailwind-variants';

import { focusRing } from '../../internal/focus.js';

/**
 * The frame around the table: the tools row above it, where the error notice stands, the bordered
 * box, the scroller inside it, the pending status.
 */
export const tableFrameStyles = tv({
  slots: {
    root: 'flex min-h-0 flex-col gap-3',
    // The tools row: the filter at the start, growing to fill the row (from its content's
    // width where the browser takes `fit-content` as a flex basis); the
    // pagination and the preferences' control at the end. Where the row is narrower than
    // 688px, the filter takes a row of its own and the end wraps
    // under it.
    tools: '@container flex flex-wrap items-end gap-x-5 gap-y-2',
    filter:
      'max-w-full flex-[1_1_auto] supports-[flex-basis:fit-content]:flex-[1_1_fit-content] @max-[43rem]:basis-full',
    // The row's end: the pagination, then the preferences' control, with a line between them.
    end: 'ms-auto flex items-center',
    pagination: 'flex',
    preferences:
      'not-first:border-surface-border flex not-first:ms-2 not-first:border-s not-first:ps-2',
    frame:
      'bg-surface border-surface-border w-full overflow-clip rounded-lg border',
    // The table scrolls sideways inside its frame when its columns are wider than the
    // frame. A scroller is the scroll root React Aria's load-more row would watch, and
    // as it grows with the rows, that row would always count as in view and read every page by
    // itself; so a paged table reads its next page from the bar's button instead. Its own scrollbar
    // is hidden: the table's sticky scrollbar under it takes its place (`tableScrollbarStyles`).
    // It keeps its sticky columns' stacking to itself, so they stay under the sticky scrollbar.
    scroller: '',
    // Around the scroller alone, for the sticky columns' edges, which stand over it and do not scroll.
    viewport: 'relative',
    // The edge beside the sticky columns: a faint line and a soft shadow on the columns scrolled
    // under it, drawn once for the whole height, clear of the scrollbars where the browser draws them. A browser draws no box shadow on a cell of a table
    // whose borders collapse. It shows only while something is scrolled under it (`sticky.ts`).
    startEdge:
      'border-control-border/40 pointer-events-none absolute start-(--patina-sticky-start-width,0px) top-0 bottom-(--patina-table-scrollbar-height,0px) w-3 border-s bg-linear-to-r from-black/12 to-transparent opacity-(--patina-sticky-start-edge,0) rtl:bg-linear-to-l dark:from-black/40',
    endEdge:
      'border-control-border/40 pointer-events-none absolute end-[calc(var(--patina-sticky-end-width,0px)+var(--patina-table-scrollbar-width,0px))] top-0 bottom-(--patina-table-scrollbar-height,0px) w-3 border-e bg-linear-to-l from-black/12 to-transparent opacity-(--patina-sticky-end-edge,0) rtl:bg-linear-to-r dark:from-black/40',
    pending: 'text-surface-foreground-muted p-4',
  },
  variants: {
    isVirtualized: { true: '', false: '' },
    // The rows scroll under the headings inside the frame, which is as tall as its place or as the
    // given height at most: every box down to the scroller gives way, and the scroller alone scrolls.
    // The browser draws the scrollbars where Patina draws none (`drawn-scrollbars`). In print there is
    // nothing to scroll, so every row is laid out.
    hasStickyHeader: {
      true: {
        root: 'max-h-(--patina-table-max-height,100%)',
        tools: 'shrink-0',
        frame: 'flex min-h-0 flex-col print:block',
        viewport: 'flex min-h-0 flex-col print:block',
        scroller:
          'drawn-scrollbars:[scrollbar-width:none] drawn-scrollbars:[&::-webkit-scrollbar]:hidden isolate min-h-0 overflow-auto print:overflow-visible',
      },
      false: {
        scroller:
          'isolate [scrollbar-width:none] overflow-x-auto [&::-webkit-scrollbar]:hidden',
      },
    },
  },
  compoundVariants: [
    {
      hasStickyHeader: true,
      isVirtualized: false,
      class: { root: 'print:max-h-none' },
    },
    // In print, a virtualized table stays as tall as it is on the screen: the rows out of view are
    // not drawn, and their room would print as blank pages.
    {
      hasStickyHeader: true,
      isVirtualized: true,
      class: {
        frame: 'print:flex',
        viewport: 'print:flex',
        scroller: 'print:overflow-hidden',
      },
    },
  ],
  defaultVariants: { hasStickyHeader: false, isVirtualized: false },
});

/** The table element, which carries the shared focus ring. */
export const tableStyles = tv({
  extend: focusRing,
  base: 'text-surface-foreground w-full border-collapse text-sm',
  variants: {
    // A resizable table lays its columns out at the widths React Aria gives them; any other table
    // sizes each column to its content within the sizes the column sets.
    allowsColumnResizing: { true: 'table-fixed', false: 'table-auto' },
  },
});
