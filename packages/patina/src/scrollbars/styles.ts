import { tv } from 'tailwind-variants';

import { focusVisibleRing } from '../internal/focus.js';

/**
 * The drawn scrollbar over a scroller's end edge. The root lies over the scroller's box, placed
 * from it, and lets the pointer through but for the thumb; it shows only where Patina draws
 * scrollbars (`drawn-scrollbars`), and never in print. The track is hidden until shown, and hides
 * again 600 ms after the last reason to show it ends, without fading under reduced motion. The thumb's hit
 * area spans the track's width, 12 pixels; the bar drawn in it is 6 pixels thick, 10 under the
 * pointer or while dragged, in the layer's muted text color, which reaches 4.5:1 on its layer by
 * the token contract.
 */
export const scrollBarsStyles = tv({
  slots: {
    root: 'drawn-scrollbars:block pointer-events-none absolute top-(--scroll-bars-top) left-(--scroll-bars-left) hidden h-(--scroll-bars-height) w-(--scroll-bars-width) print:hidden',
    track:
      'invisible absolute end-0 top-(--scroll-bars-inset) bottom-(--scroll-bars-inset) w-3 opacity-0 transition-[opacity,visibility] delay-600 duration-200 group-data-[shown]/bars:visible group-data-[shown]/bars:opacity-100 group-data-[shown]/bars:delay-0 motion-reduce:duration-0',
    thumb:
      "pointer-events-auto absolute inset-x-0 top-0 h-(--scroll-bars-thumb) translate-y-(--scroll-bars-offset) touch-none before:absolute before:inset-y-0 before:end-0.5 before:w-1.5 before:rounded-full before:transition-[width] before:content-[''] group-data-[dragging]/bars:before:w-2.5 hover:before:w-2.5 motion-reduce:before:transition-none",
  },
  variants: {
    layer: {
      surface: { thumb: 'before:bg-surface-foreground-muted' },
      overlay: { thumb: 'before:bg-overlay-foreground-muted' },
      canvas: { thumb: 'before:bg-canvas-foreground-muted' },
    },
  },
  defaultVariants: { layer: 'surface' },
});

/**
 * A scroll area: a flex column that takes the caller's size (its height, or `flex-1 min-h-0` in a
 * column), a viewport that scrolls inside it, and the bars over the viewport's end edge. The end
 * gutter, where Patina draws the bars, keeps the content's ends out from under them.
 */
export const scrollAreaStyles = tv({
  slots: {
    root: 'relative flex min-h-0 flex-col',
    viewport:
      'scrollbar-drawn drawn-scrollbars:pe-3 min-h-0 flex-1 overflow-y-auto',
  },
  variants: {
    // A named viewport takes the keyboard's focus, its ring inside its edge, so the root never
    // clips it.
    isFocusable: {
      true: { viewport: `${focusVisibleRing()} -outline-offset-2` },
    },
  },
});
