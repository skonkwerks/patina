'use client';

import { tv } from 'tailwind-variants';

import { cartesianChartStyles } from '../cartesianchart/styles.js';

/**
 * A pie or a donut, in the look of `CartesianChart`, whose legend, tooltip, table and states it
 * shares: slices parted by a gap in the layer's own color, their labels beside the ring in the
 * layer's text, and the donut's figure in its middle. In forced colors the slices are the text's
 * color and the gaps the page's, so the ring keeps its shape and the words name its parts.
 */
export const pieChartStyles = tv({
  extend: cartesianChartStyles,
  slots: {
    pieFrame: 'min-w-0',
    // What is drawn, dimmed as one while new data is read.
    pieDrawing: '',
    pie: 'absolute inset-0 overflow-visible',
    slice: 'forced-colors:fill-[CanvasText] forced-colors:stroke-[Canvas]',
    // The mark on the slice pointed at, an arc outside it.
    sliceMark: 'fill-current',
    pieCenter:
      'pointer-events-none absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center text-center',
    pieCenterTitle: 'leading-tight font-semibold tabular-nums',
    pieMuted: 'text-xs',
    pieLabel: 'pointer-events-none absolute w-max text-xs whitespace-nowrap',
    pieLabelTitle: 'font-medium',
    // Where the tooltip stands: a point beside the slice.
    pieAnchor: 'pointer-events-none absolute size-px',
    details: 'flex flex-col gap-1.5',
    detail: 'flex justify-between gap-4',
    detailKey: 'text-overlay-foreground-muted min-w-0 wrap-anywhere',
    segmentName: 'flex min-w-0 items-center gap-2',
    legendValue: 'font-semibold tabular-nums [unicode-bidi:plaintext]',
    legendShare: 'tabular-nums [unicode-bidi:plaintext]',
    hiddenMark: 'text-surface-foreground-muted ms-2 text-xs',
    totalCell: 'font-semibold tabular-nums [unicode-bidi:plaintext]',
  },
  variants: {
    layer: {
      canvas: {
        slice: 'stroke-canvas',
        pieMuted: 'text-canvas-foreground-muted',
        legendShare: 'text-canvas-foreground-muted',
      },
      surface: {
        slice: 'stroke-surface',
        pieMuted: 'text-surface-foreground-muted',
        legendShare: 'text-surface-foreground-muted',
      },
      overlay: {
        slice: 'stroke-overlay',
        pieMuted: 'text-overlay-foreground-muted',
        legendShare: 'text-overlay-foreground-muted',
      },
    },
    isPending: {
      true: {
        pieDrawing:
          'opacity-50 transition-opacity motion-reduce:transition-none',
      },
    },
    isTableView: { true: { pieFrame: 'invisible' } },
    // Room for the focus ring, which the scroller's edge would cut.
    isScrollable: { true: { pieFrame: '-m-1 overflow-x-auto p-1' } },
    isFullHeight: { true: { pieFrame: 'h-full min-h-0', plot: 'h-full' } },
  },
});
