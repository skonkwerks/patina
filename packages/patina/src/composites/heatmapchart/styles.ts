'use client';

import { tv } from 'tailwind-variants';

import { cartesianChartStyles } from '../cartesianchart/styles.js';

/**
 * A heatmap in the look of `CartesianChart`, whose axis labels, tooltip, table and states it shares.
 * Its colors are its data, so they stay in forced colors.
 */
export const heatmapChartStyles = tv({
  extend: cartesianChartStyles,
  slots: {
    frame: '',
    // What is drawn, dimmed as one while new data is read.
    cells: 'absolute inset-0 overflow-visible [forced-color-adjust:none]',
    cellValue: 'fill-current text-xs tabular-nums [unicode-bidi:plaintext]',
    // A cell without data: an outline with a stroke across, unlike any value's fill.
    missing:
      'fill-none stroke-current stroke-1 opacity-50 forced-colors:stroke-[CanvasText] forced-colors:opacity-100',
    // The row and the column of the cell pointed at, faintly, and the cell.
    marks: 'pointer-events-none absolute inset-0 overflow-visible',
    band: 'fill-none stroke-current stroke-1 opacity-50 forced-colors:opacity-100',
    mark: 'fill-none stroke-current stroke-2',
    // A name with its cell pointed at takes the text's full color.
    activeName: '',
    cellAnchor: 'pointer-events-none absolute',
    // The legend: a bar of the scale's colors, or a box for each step.
    key: 'flex min-w-0 flex-1 flex-col gap-1.5',
    keyItems: 'flex flex-wrap items-start gap-x-4 gap-y-1.5 text-xs',
    keyScale: 'flex w-48 max-w-full flex-col gap-1',
    keyBar:
      'relative h-2.5 rounded-sm [forced-color-adjust:none] [print-color-adjust:exact]',
    keyMark:
      'absolute -inset-y-0.5 w-0.5 -translate-x-1/2 rounded-full bg-current',
    keyEnds: 'relative flex justify-between tabular-nums',
    keyMiddle: 'absolute -translate-x-1/2',
    keyItem: 'flex items-center gap-1.5 tabular-nums',
    keySwatch:
      'size-3 shrink-0 rounded-xs outline-offset-1 outline-current [forced-color-adjust:none] [print-color-adjust:exact]',
  },
  variants: {
    layer: {
      canvas: {
        marks: 'text-canvas-foreground',
        missing: 'text-canvas-foreground-muted',
        activeName: 'text-canvas-foreground font-medium',
      },
      surface: {
        marks: 'text-surface-foreground',
        missing: 'text-surface-foreground-muted',
        activeName: 'text-surface-foreground font-medium',
      },
      overlay: {
        marks: 'text-overlay-foreground',
        missing: 'text-overlay-foreground-muted',
        activeName: 'text-overlay-foreground font-medium',
      },
    },
    // Rows that need more height than there is keep it, and scroll, with their names beside them.
    isFullHeight: {
      true: { frame: 'grid-rows-[minmax(min-content,1fr)_auto]' },
    },
    isPending: {
      true: {
        cells: 'opacity-50 transition-opacity motion-reduce:transition-none',
      },
    },
  },
});

export type HeatmapStyles = ReturnType<typeof heatmapChartStyles>;
