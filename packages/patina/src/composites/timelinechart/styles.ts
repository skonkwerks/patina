'use client';

import { tv } from 'tailwind-variants';

import { focusRing } from '../../internal/focus.js';
import { cartesianChartStyles } from '../cartesianchart/styles.js';

/**
 * Rows on one time axis, in the look of `CartesianChart`, whose legend, tooltip, table, zoom and
 * states it shares. One element scrolls the rows, their names and their durations together, both
 * ways, with the browser's own scrollbars; the axis and the events' row stay at its top, and the
 * names and the durations at its sides. In forced colors the bars are outlines in the text's
 * color, and the selected row takes the highlight's.
 */
export const timelineChartStyles = tv({
  extend: cartesianChartStyles,
  slots: {
    // The scroller keeps what is focused clear of what stays at its edges.
    scroller:
      'relative isolate grid min-w-0 overflow-auto overscroll-x-contain rounded-sm',
    head: 'sticky top-0 z-10 flex flex-col justify-end text-xs font-medium',
    headTitle: 'truncate pb-1.5',
    axisTitle: 'truncate text-center',
    xLabels: 'col-auto w-full font-normal',
    column: 'flex min-w-0 flex-col',
    state: 'static flex-1',
    plot: '',
    // The names' and the durations' columns, over the plot where it scrolls under them.
    // At most a third of the width: a longer name is cut short, its description last.
    names: 'sticky start-0 z-20 min-w-0',
    durations: 'sticky end-0 z-20 min-w-1 text-xs tabular-nums',
    // The events' row, under the axis.
    trackCell: 'sticky z-10 flex items-center text-xs',
    trackTitle: 'truncate ps-2 pe-3',
    list: 'relative outline-0',
    row: 'relative flex min-w-0 items-center gap-2 border-s-2 border-transparent ps-1.5 pe-3 text-xs select-none',
    rowKey: 'shrink-0',
    rowName: 'flex min-w-0 gap-1',
    // Both grow from nothing up to their own text, so what one does not need goes to the other.
    rowNameMain: 'max-w-max grow basis-0 truncate font-medium',
    rowDescription: 'max-w-max grow basis-0 truncate',
    durationTitle: 'truncate ps-3 pe-1 pb-1.5 text-end',
    duration:
      'relative flex items-center justify-end ps-3 pe-1 whitespace-nowrap [unicode-bidi:plaintext]',
    // On the layer's own color, since a warning's is too light on the fill of a row pointed at.
    overTarget: 'text-warning -me-1 rounded-sm px-1 font-medium',
    // Behind a row's marks, across its three parts.
    rowFill:
      'pointer-events-none absolute inset-x-0 border-transparent forced-colors:border-y-2 forced-colors:bg-[Canvas]',
    rows: 'relative',
    svg: 'absolute inset-0 motion-reduce:transition-none forced-colors:text-[CanvasText]',
    barFill: 'forced-colors:fill-[Canvas]',
    barEdge: 'forced-colors:stroke-[CanvasText]',
    shape: 'forced-colors:fill-[CanvasText]',
    // A mark in the text's color, with an edge in the layer's on each side, so it stands clear of
    // any bar it crosses.
    tick: 'stroke-current [shape-rendering:crispEdges]',
    ink: '',
    keyBar: 'forced-colors:fill-[Canvas] forced-colors:stroke-[CanvasText]',
    clear: '[shape-rendering:crispEdges] forced-colors:stroke-[Canvas]',
    quiet: 'forced-colors:text-[CanvasText]',
    markLabel:
      'fill-current [stroke-width:4] text-[0.6875rem] [paint-order:stroke] [stroke-linejoin:round]',
    reached:
      'pointer-events-none absolute rounded-md outline-2 outline-offset-1 outline-current forced-colors:outline-[Highlight]',
    reachedLine:
      'pointer-events-none absolute w-px bg-current forced-colors:bg-[Highlight]',
    reachedMark:
      'pointer-events-none absolute size-4.5 rounded-full border border-current forced-colors:border-[Highlight]',
    focus:
      'outline-focus-ring pointer-events-none absolute inset-0 z-20 rounded-sm outline-2 -outline-offset-2 forced-colors:outline-[Highlight]',
    // Where the tooltip stands, and what the keyboard brings into view.
    anchor: 'pointer-events-none absolute w-px',
    lineName: 'text-overlay-foreground-muted max-w-2/3 wrap-break-word',
    line: 'flex items-baseline justify-between gap-4',
    titleKey: 'me-1.5 inline-block align-[-0.05em]',
    tables: 'flex flex-col gap-4',
    tableStep: 'block',
  },
  variants: {
    layer: {
      canvas: {
        head: 'bg-canvas text-canvas-foreground-muted',
        names: 'bg-canvas',
        durations: 'bg-canvas',
        trackCell: 'bg-canvas',
        rowDescription: 'text-canvas-foreground-muted',
        overTarget: 'bg-canvas',
        clear: 'stroke-canvas',
        ink: 'text-canvas-foreground',
        markLabel: 'stroke-canvas',
        quiet: 'text-canvas-foreground-muted',
      },
      surface: {
        head: 'bg-surface text-surface-foreground-muted',
        names: 'bg-surface',
        durations: 'bg-surface',
        trackCell: 'bg-surface',
        rowDescription: 'text-surface-foreground-muted',
        overTarget: 'bg-surface',
        clear: 'stroke-surface',
        ink: 'text-surface-foreground',
        markLabel: 'stroke-surface',
        quiet: 'text-surface-foreground-muted',
      },
      overlay: {
        head: 'bg-overlay text-overlay-foreground-muted',
        names: 'bg-overlay',
        durations: 'bg-overlay',
        trackCell: 'bg-overlay',
        rowDescription: 'text-overlay-foreground-muted',
        overTarget: 'bg-overlay',
        clear: 'stroke-overlay',
        ink: 'text-overlay-foreground',
        markLabel: 'stroke-overlay',
        quiet: 'text-overlay-foreground-muted',
      },
    },
    isTableView: {
      true: { scroller: 'invisible', drawing: 'min-h-60' },
    },
    // A state's words take the height there is, and as much as they need.
    hasState: { true: { plot: 'flex flex-1 flex-col' } },
    isSelectable: { true: { duration: 'cursor-default' } },
    isSelected: {
      true: {
        rowFill: 'bg-primary/10 forced-colors:border-[Highlight]',
      },
    },
    isPointed: { true: { rowFill: '' }, false: {} },
    isFullHeight: {
      true: { scroller: 'h-full min-h-0', frameBox: 'min-h-0 flex-1' },
    },
  },
  compoundVariants: [
    {
      isSelected: false,
      isPointed: true,
      layer: 'surface',
      class: { rowFill: 'bg-surface-hover' },
    },
    {
      isSelected: false,
      isPointed: true,
      layer: 'overlay',
      class: { rowFill: 'bg-overlay-hover' },
    },
    {
      isSelected: true,
      isPointed: true,
      class: { rowFill: 'bg-primary/12' },
    },
  ],
});

export type TimelineStyles = ReturnType<typeof timelineChartStyles>;

/** A row's name in the list: its focus ring, and the bar at its start while it is selected. */
export const rowItemStyles = tv({
  extend: focusRing,
  base: 'rounded-sm -outline-offset-2',
  variants: {
    isSelected: {
      true: 'border-s-primary forced-colors:border-s-[Highlight] forced-colors:bg-[Highlight] forced-colors:text-[HighlightText] forced-colors:[&_*]:text-[HighlightText] [&_[data-description]]:text-inherit',
      false: '',
    },
  },
});
