'use client';

import { tv } from 'tailwind-variants';

import { cartesianChartStyles } from '../cartesianchart/styles.js';

/**
 * Lanes on one time axis, in the look of `CartesianChart`, whose legend, tooltip, table, zoom and
 * states it shares. The lanes' names stand beside the plot, level with their lanes; the band over
 * the first lane holds the chosen time's label. In forced colors the marks are the text's color
 * and the cursor the highlight's.
 */
export const laneChartStyles = tv({
  extend: cartesianChartStyles,
  slots: {
    // Its width is that of the widest name and value it may hold, whatever the cursor shows.
    gutter: 'relative max-w-50 min-w-24 pe-3 text-xs leading-4',
    gutterSizer: 'invisible flex h-0 gap-2 overflow-hidden whitespace-nowrap',
    lane: 'absolute start-0 end-3 flex flex-col justify-center overflow-hidden',
    laneLine: 'flex min-w-0 items-start gap-2',
    laneMark: 'mt-[0.1875rem] size-2.5 shrink-0',
    laneName: 'min-w-0 flex-1 font-medium wrap-anywhere',
    laneValue:
      'shrink-0 text-end font-semibold tabular-nums [unicode-bidi:plaintext]',
    laneDescription: 'truncate ps-4.5',
    // What the plot draws, dimmed as one while new data is read.
    lanes:
      'absolute inset-0 overflow-visible motion-reduce:transition-none forced-colors:text-[CanvasText]',
    laneFill: 'forced-colors:fill-none',
    // A mark in a series' color, which forced colors replace with the text's.
    laneStroke: 'forced-colors:stroke-[CanvasText]',
    laneShape: 'forced-colors:fill-[CanvasText]',
    // A series with no color of its own.
    quiet: 'forced-colors:text-[CanvasText]',
    laneText: 'fill-current text-[0.6875rem]',
    moments: 'pointer-events-none absolute inset-0 overflow-visible',
    cursorLine: 'stroke-primary forced-colors:stroke-[Highlight]',
    crosshairLine: 'forced-colors:stroke-[CanvasText]',
    momentLabel:
      'pointer-events-none absolute top-0 max-w-full truncate rounded-sm px-1 text-[0.6875rem] leading-4 whitespace-nowrap tabular-nums [unicode-bidi:plaintext]',
    cursorLabel:
      'bg-primary text-primary-foreground forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]',
    nowLabel: '',
    tooltipEvent: 'col-start-2 col-end-4 min-w-0 wrap-anywhere',
    legendHiddenBy: 'text-xs',
    tableEvent: 'block whitespace-nowrap',
    tableCursor: 'text-surface-foreground-muted block text-xs',
  },
  variants: {
    layer: {
      canvas: {
        laneDescription: 'text-canvas-foreground-muted',
        quiet: 'text-canvas-foreground-muted',
        nowLabel: 'text-canvas-foreground-muted',
        legendHiddenBy: 'text-canvas-foreground-muted',
        lanes: 'text-canvas-foreground',
        crosshairLine: 'stroke-canvas-foreground-muted',
      },
      surface: {
        laneDescription: 'text-surface-foreground-muted',
        quiet: 'text-surface-foreground-muted',
        nowLabel: 'text-surface-foreground-muted',
        legendHiddenBy: 'text-surface-foreground-muted',
        lanes: 'text-surface-foreground',
        crosshairLine: 'stroke-surface-foreground-muted',
      },
      overlay: {
        laneDescription: 'text-overlay-foreground-muted',
        quiet: 'text-overlay-foreground-muted',
        nowLabel: 'text-overlay-foreground-muted',
        legendHiddenBy: 'text-overlay-foreground-muted',
        lanes: 'text-overlay-foreground',
        crosshairLine: 'stroke-overlay-foreground-muted',
      },
    },
    isPending: { true: { lanes: 'opacity-50 transition-opacity' } },
    /** Whether a lane has room for its name on two lines. */
    isTall: {
      true: { laneName: 'line-clamp-2' },
      false: { laneName: 'truncate' },
    },
  },
});

export type LaneStyles = ReturnType<typeof laneChartStyles>;
