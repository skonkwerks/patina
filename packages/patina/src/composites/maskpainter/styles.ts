import { tv } from 'tailwind-variants';

import { focusVisibleRing } from '../../internal/focus.js';

/**
 * A mask painter's parts, in an area of a given height (32rem unless the caller sizes it): the
 * tools, and the room the picture is fitted in. The room is a size container, so the picture's box
 * takes the largest size of the picture's shape that fits, without being measured. What is painted
 * is drawn in the error token's red, translucent, as image editors draw a mask, whatever the theme's
 * own accent is. The brush's outline is a light line between two dark ones, so it shows on any picture.
 */
export const maskPainterStyles = tv({
  slots: {
    root: 'flex h-[32rem] min-h-0 min-w-0 flex-col gap-3',
    tools: 'flex shrink-0 flex-wrap items-end gap-x-4 gap-y-2',
    tool: 'flex items-center gap-1.5',
    brushSize: 'order-last w-full min-w-40 flex-1 sm:order-none sm:max-w-64',
    history: 'ms-auto flex items-center gap-1 sm:ms-0',
    icon: 'size-4',
    room: [
      focusVisibleRing(),
      '[container-type:size] relative flex min-h-0 flex-1 touch-none items-center justify-center overflow-hidden rounded-md select-none',
    ],
    box: 'relative shrink-0',
    picture: 'absolute inset-0 size-full max-w-none',
    mask: 'text-error absolute inset-0 size-full opacity-60',
    brush:
      'pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-white shadow-[0_0_0_1px_black,inset_0_0_0_1px_black]',
  },
  variants: {
    isReady: {
      // The pointer is the brush's outline.
      true: { room: 'cursor-none' },
      // A picture still loading has no size to lay it out by.
      false: { box: 'sr-only' },
    },
  },
});

/** A `MaskPainterDialog`'s parts: the modal is as large as a media viewer's, and the painter fills it. */
export const maskPainterDialogStyles = tv({
  slots: {
    modal: 'flex h-[90vh] max-w-6xl flex-col overflow-hidden',
    dialog: 'min-h-0 flex-1',
    painterBox: 'flex min-h-0 flex-1 flex-col',
    painter: 'tablet:min-h-0 h-auto min-h-[60vh] flex-1',
    actions: 'flex shrink-0 justify-end gap-2',
  },
});
