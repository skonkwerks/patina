import { tv } from 'tailwind-variants';

import { focusVisibleRing } from '../../internal/focus.js';

/**
 * A zoomable picture's parts. The room fills the slide or the box it is given and scrolls the
 * picture inside it once it is larger than the room; its box is centered while it is smaller
 * (`margin: auto` in a flex box, which, unlike centering by alignment, never cuts off a side that
 * overflows). While zoomed in, the room takes the focus, with the shared ring inside its edge, and
 * a grab cursor says it can be dragged. The controls float over the room's bottom end, on the
 * overlay surface, so they read over any picture, and wrap in a room too narrow for one row.
 */
export const zoomablePictureStyles = tv({
  slots: {
    root: 'relative size-full min-h-0 min-w-0 overflow-hidden',
    room: [
      focusVisibleRing(),
      'absolute inset-0 flex -outline-offset-2 select-none',
    ],
    box: 'relative m-auto shrink-0',
    picture: 'absolute inset-0 size-full max-w-none',
    controls:
      'bg-overlay border-overlay-border text-overlay-foreground absolute end-2 bottom-2 flex max-w-[calc(100%-1rem)] flex-wrap items-center justify-end gap-1 rounded-md border p-1 shadow-lg',
    percent: 'min-w-12 text-center text-xs tabular-nums',
    separator: 'mx-1',
    icon: 'size-4',
  },
  variants: {
    isZoomed: {
      // Only a zoomed picture scrolls: a fitted one is whole in its room, and a room that cannot
      // scroll is no region the keyboard has to reach.
      true: { room: 'cursor-grab touch-none overflow-auto' },
      false: { room: 'touch-pan-y overflow-hidden' },
    },
    isMovedAlone: { true: '' },
  },
  compoundVariants: [
    { isZoomed: true, isMovedAlone: true, class: { room: 'cursor-move' } },
  ],
});

/** A group of pictures: what its one set of controls stands in the corner of. */
export const zoomablePictureGroupStyles = tv({
  base: 'relative min-h-0 min-w-0',
});
