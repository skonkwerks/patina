import { tv } from 'tailwind-variants';

/**
 * A sparkline, drawn as a trend's quiet companion to a number: its line, wash or columns in the
 * layer's quieter text color, and its latest value, the one the number beside it states, in its
 * own color, a dot ringed in the layer's own color or the last column.
 */
export const sparklineStyles = tv({
  slots: {
    root: 'relative block w-full min-w-8',
    svg: 'block w-full overflow-visible',
    line: 'fill-none forced-colors:stroke-[CanvasText]',
    wash: 'forced-colors:fill-[Canvas]',
    column: 'forced-colors:fill-[CanvasText]',
    latestColumn: 'fill-(--sparkline-color) forced-colors:fill-[Highlight]',
    dot: 'absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-(--sparkline-color) ring-2 forced-colors:bg-[Highlight]',
    isolated:
      'absolute size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full forced-colors:bg-[CanvasText]',
  },
  variants: {
    layer: {
      canvas: {
        line: 'stroke-canvas-foreground-muted',
        wash: 'fill-canvas-foreground-muted',
        column: 'fill-canvas-foreground-muted',
        dot: 'ring-canvas',
        isolated: 'bg-canvas-foreground-muted',
      },
      surface: {
        line: 'stroke-surface-foreground-muted',
        wash: 'fill-surface-foreground-muted',
        column: 'fill-surface-foreground-muted',
        dot: 'ring-surface',
        isolated: 'bg-surface-foreground-muted',
      },
      overlay: {
        line: 'stroke-overlay-foreground-muted',
        wash: 'fill-overlay-foreground-muted',
        column: 'fill-overlay-foreground-muted',
        dot: 'ring-overlay',
        isolated: 'bg-overlay-foreground-muted',
      },
    },
  },
  defaultVariants: { layer: 'surface' },
});
