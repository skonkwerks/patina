import { tv } from 'tailwind-variants';

import { popoverStyles } from '../../aria/popover/component.js';
import { focusRing, focusVisibleRing } from '../../internal/focus.js';

/**
 * A chart, drawn quietly so its data is the loud part: hairline grid lines in the layer's border
 * color; tick labels, axis titles, thresholds and the crosshair in its quieter text; 2px lines,
 * area fills as a wash of their series' color, columns no wider than 24px with a rounded end. A
 * dot carries a ring of the layer's own color, so it stands clear where it crosses a line. Text is
 * never drawn in a series' color: the legend and the tooltip key each series with a mark of its
 * color beside its name.
 */
export const cartesianChartStyles = tv({
  slots: {
    // The root takes the focus only when the part that held it goes away, and shows it as any
    // focus is shown.
    root: [
      focusVisibleRing(),
      'flex min-w-0 flex-col gap-3 rounded-md text-sm',
    ],
    // The app's filters, at the chart's top: a row that wraps, its controls level at their foot.
    filters: 'flex min-w-0 flex-wrap items-end gap-3',
    // A failed refresh's notice, above the drawing as last read.
    notice: 'min-w-0',
    // The axes' titles, the plot and its labels; the table view lies over them, in the same box.
    drawing: 'relative flex min-w-0 flex-col gap-3',
    frame: 'grid min-w-0 grid-cols-[auto_minmax(0,1fr)]',
    yTitle: '-mb-1 text-xs font-medium',
    yLabels: 'relative grid min-w-6',
    // Every label, invisible and one under the other, gives the column the width of the widest.
    ySizer:
      'invisible h-0 overflow-hidden pe-2 text-xs whitespace-nowrap tabular-nums',
    yLabel:
      'absolute end-0 -translate-y-1/2 pe-2 text-xs leading-none whitespace-nowrap tabular-nums [unicode-bidi:plaintext]',
    plot: [focusRing.base, 'relative min-w-0 rounded-sm'],
    svg: 'block overflow-visible',
    // The crosshair's own drawing, over the plot's.
    crosshairLayer: 'pointer-events-none absolute inset-0 overflow-visible',
    grid: 'stroke-1 [shape-rendering:crispEdges]',
    // A dot's ring, in the layer's own fill, so a dot stands clear where it crosses a line.
    ring: '',
    // The gap a y axis' break cuts in its foot, in the layer's own fill.
    breakFill: '',
    // The break's strokes and the baseline, in the layer's quieter text color.
    reference: '',
    xLabels: 'relative col-start-2 h-6',
    xLabel:
      'absolute top-1.5 text-xs leading-none whitespace-nowrap tabular-nums [unicode-bidi:plaintext]',
    xTitle: '-mt-2 text-center text-xs font-medium',
    thresholdLabel: 'text-xs',
    crosshair: 'stroke-1 [shape-rendering:crispEdges]',
    state: 'absolute inset-0 flex items-center justify-center p-4 text-center',
    tooltip: [
      popoverStyles(),
      'pointer-events-none absolute top-2 z-10 flex flex-col gap-2 p-3 text-sm',
    ],
    tooltipHeader: 'flex items-start justify-between gap-2 font-medium',
    tooltipTitle: 'min-w-0 py-0.5',
    tooltipRows: 'flex flex-col gap-1.5',
    tooltipRow:
      'grid grid-cols-[1rem_minmax(0,1fr)_auto] items-baseline gap-x-2',
    tooltipKey: 'self-center',
    tooltipName: 'min-w-0 wrap-anywhere',
    tooltipValue:
      'text-end font-semibold tabular-nums [unicode-bidi:plaintext]',
    tooltipDescription:
      'text-overlay-foreground-muted col-start-2 col-end-4 text-xs',
    tooltipFooter:
      'border-overlay-border text-overlay-foreground-muted border-t pt-2 text-xs',
    // The row under the drawing: the legend, and the table view's button at its end.
    footer: 'flex flex-wrap items-start gap-x-4 gap-y-2',
    legend: 'flex min-w-0 flex-1 flex-col gap-1.5',
    legendTitle: 'text-xs font-medium',
    legendItems: 'flex flex-wrap gap-x-4 gap-y-1',
    legendKey: 'shrink-0',
    live: 'sr-only',
    // The choice of the chart or its table, at the end of the legend's row.
    viewChoice: 'ms-auto',
    viewIcon: '-ms-0.5 me-1.5 size-4',
    // The pinned tooltip: the tooltip's look, on a popover the focus moves into.
    pinned: 'max-w-[calc(100vw-2rem)] p-3 text-sm',
    pinnedDialog: 'flex flex-col gap-2 outline-0',
    pinnedClose: '-me-1.5 -mt-1',
    pinnedCloseIcon: 'size-4',
    // The pinned tooltip's mark: the crosshair's line, which the popover stands beside.
    pinnedAnchor: 'pointer-events-none absolute top-0 bottom-0 w-px',
    table: 'absolute inset-0',
    tableValue: 'tabular-nums [unicode-bidi:plaintext]',
    // The table is a surface whatever layer the chart stands on, as Patina's tables are.
    tableDescription: 'text-surface-foreground-muted block text-xs',
  },
  variants: {
    layer: {
      canvas: {
        root: 'text-canvas-foreground',
        svg: 'text-canvas-foreground-muted',
        yTitle: 'text-canvas-foreground-muted',
        yLabel: 'text-canvas-foreground-muted',
        xLabel: 'text-canvas-foreground-muted',
        xTitle: 'text-canvas-foreground-muted',
        grid: 'stroke-canvas-border',
        thresholdLabel: 'fill-canvas-foreground-muted',
        crosshair: 'stroke-canvas-foreground-muted',
        ring: 'stroke-canvas',
        breakFill: 'fill-canvas',
        reference: 'stroke-canvas-foreground-muted',
        state: 'text-canvas-foreground-muted',
        legendTitle: 'text-canvas-foreground-muted',
      },
      surface: {
        root: 'text-surface-foreground',
        svg: 'text-surface-foreground-muted',
        yTitle: 'text-surface-foreground-muted',
        yLabel: 'text-surface-foreground-muted',
        xLabel: 'text-surface-foreground-muted',
        xTitle: 'text-surface-foreground-muted',
        grid: 'stroke-surface-border',
        thresholdLabel: 'fill-surface-foreground-muted',
        crosshair: 'stroke-surface-foreground-muted',
        ring: 'stroke-surface',
        breakFill: 'fill-surface',
        reference: 'stroke-surface-foreground-muted',
        state: 'text-surface-foreground-muted',
        legendTitle: 'text-surface-foreground-muted',
      },
      overlay: {
        root: 'text-overlay-foreground',
        svg: 'text-overlay-foreground-muted',
        yTitle: 'text-overlay-foreground-muted',
        yLabel: 'text-overlay-foreground-muted',
        xLabel: 'text-overlay-foreground-muted',
        xTitle: 'text-overlay-foreground-muted',
        grid: 'stroke-overlay-border',
        thresholdLabel: 'fill-overlay-foreground-muted',
        crosshair: 'stroke-overlay-foreground-muted',
        ring: 'stroke-overlay',
        breakFill: 'fill-overlay',
        reference: 'stroke-overlay-foreground-muted',
        state: 'text-overlay-foreground-muted',
        legendTitle: 'text-overlay-foreground-muted',
      },
    },
    isFocusVisible: {
      true: { plot: 'outline-2' },
      false: { plot: 'outline-0' },
    },
    isPending: { true: { svg: 'opacity-50 transition-opacity' } },
    // A hidden series' key fades in the legend; its name is struck through (`legendItemStyles`).
    isHidden: { true: { legendKey: 'opacity-40' } },
    // While the table shows, the drawing keeps its place under it, unseen and out of reach, so the
    // chart keeps its size and the drawing is back at once.
    isTableView: {
      true: { yTitle: 'invisible', frame: 'invisible', xTitle: 'invisible' },
    },
    isFullHeight: {
      true: {
        root: 'h-full',
        drawing: 'min-h-0 flex-1',
        frame: 'min-h-0 flex-1 grid-rows-[minmax(0,1fr)_auto]',
      },
    },
    width: {
      sm: { tooltip: 'w-56 max-w-[calc(100%-1rem)]', pinned: 'w-56' },
      md: { tooltip: 'w-72 max-w-[calc(100%-1rem)]', pinned: 'w-72' },
      lg: { tooltip: 'w-96 max-w-[calc(100%-1rem)]', pinned: 'w-96' },
    },
  },
  defaultVariants: { layer: 'surface', width: 'md' },
});

/**
 * A legend item: a toggle with the series' key and name. While its series is hidden its name is
 * struck through in the layer's quieter text, which keeps 4.5:1, and its key fades: the item is not
 * disabled, so its words keep their contrast.
 */
export const legendItemStyles = tv({
  extend: focusRing,
  base: 'inline-flex cursor-default items-center gap-2 rounded-sm px-1 py-0.5 text-sm select-none',
  variants: {
    isSelected: { false: 'line-through decoration-1' },
    layer: { canvas: '', surface: '', overlay: '' },
  },
  compoundVariants: [
    {
      isSelected: false,
      layer: 'canvas',
      class: 'text-canvas-foreground-muted',
    },
    {
      isSelected: false,
      layer: 'surface',
      class: 'text-surface-foreground-muted',
    },
    {
      isSelected: false,
      layer: 'overlay',
      class: 'text-overlay-foreground-muted',
    },
  ],
});
