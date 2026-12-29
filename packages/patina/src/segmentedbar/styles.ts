import { tv } from 'tailwind-variants';

/**
 * A bar of a whole's parts, each as wide as its share with a hairline gap between, on a track in
 * the layer's border color, as every bar in the package is drawn, and a legend under it: each part's swatch, name and value. A part takes
 * its status tone, as `Meter`'s fill does: `neutral` in the layer's muted text color, the others in
 * their status color; each reaches 4.5:1 on its layer in every built-in theme, which the theme
 * contract checks. A zero in the legend is muted, as a zero `Stat` is.
 */
export const segmentedBarStyles = tv({
  slots: {
    root: 'flex flex-col gap-4',
    bar: 'flex h-3.5 gap-0.5 overflow-hidden rounded forced-colors:border forced-colors:border-[CanvasText]',
    segment: 'min-w-1 forced-colors:bg-[CanvasText]',
    legend: 'flex flex-wrap gap-x-7 gap-y-2 text-sm',
    item: 'flex items-center gap-2',
    swatch: 'size-2.5 shrink-0 rounded-sm forced-colors:bg-[CanvasText]',
    value: 'font-semibold tabular-nums',
  },
  variants: {
    layer: {
      canvas: { bar: 'bg-canvas-border', legend: 'text-canvas-foreground' },
      surface: { bar: 'bg-surface-border', legend: 'text-surface-foreground' },
      overlay: { bar: 'bg-overlay-border', legend: 'text-overlay-foreground' },
    },
    tone: {
      neutral: {},
      info: { segment: 'bg-info', swatch: 'bg-info' },
      success: { segment: 'bg-success', swatch: 'bg-success' },
      warning: { segment: 'bg-warning', swatch: 'bg-warning' },
      error: { segment: 'bg-error', swatch: 'bg-error' },
    },
    isMuted: { true: {}, false: {} },
  },
  compoundVariants: [
    {
      tone: 'neutral',
      layer: 'canvas',
      class: {
        segment: 'bg-canvas-foreground-muted',
        swatch: 'bg-canvas-foreground-muted',
      },
    },
    {
      tone: 'neutral',
      layer: 'surface',
      class: {
        segment: 'bg-surface-foreground-muted',
        swatch: 'bg-surface-foreground-muted',
      },
    },
    {
      tone: 'neutral',
      layer: 'overlay',
      class: {
        segment: 'bg-overlay-foreground-muted',
        swatch: 'bg-overlay-foreground-muted',
      },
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
  defaultVariants: { layer: 'surface', tone: 'neutral', isMuted: false },
});
