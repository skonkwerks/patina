import { tv } from 'tailwind-variants';

import { DISABLED } from '../../internal/disabled.js';
import { focusRing } from '../../internal/focus.js';

/** The pictures fill one box, which has the height of the `after` picture unless it is given one. */
export const imageComparisonStyles = tv({
  slots: {
    // One row that takes the height left by any limit, so both pictures have the same box.
    root: 'relative isolate grid w-full grid-rows-[minmax(0,1fr)] overflow-hidden rounded-lg',
    // The image itself too, where it stands in a `picture` or a wrapper of a framework.
    picture:
      '*:block *:size-full *:object-cover [&_img]:block [&_img]:size-full [&_img]:object-cover',
    before: 'absolute inset-0',
    after: 'size-full',
    // Each label belongs to its picture, so the other picture covers it as the divider passes.
    label:
      'bg-surface/90 text-surface-foreground absolute size-auto max-w-[45%] truncate rounded-md px-2 py-0.5 text-xs font-medium',
    beforeLabel: 'start-2 top-2',
    afterLabel: '',
    // A press anywhere moves the divider there. A finger must take the divider itself, so a swipe
    // over the pictures still scrolls the page.
    track: 'absolute! inset-0 pointer-coarse:pointer-events-none',
  },
  variants: {
    orientation: {
      horizontal: { afterLabel: 'end-2 top-2', track: 'cursor-col-resize' },
      vertical: { afterLabel: 'start-2 bottom-2', track: 'cursor-row-resize' },
    },
    isDisabled: { true: { track: 'cursor-not-allowed' } },
  },
});

/** The divider: a line across the pictures with a round handle in its middle. */
export const imageComparisonDividerStyles = tv({
  slots: {
    root: 'pointer-events-auto flex items-center justify-center',
    line: 'bg-surface absolute shadow-sm forced-colors:bg-[CanvasText]',
    handle: [
      focusRing.base,
      'bg-surface text-surface-foreground border-control-border relative flex size-8 items-center justify-center rounded-full border shadow-sm',
    ],
    icon: 'size-4',
  },
  variants: {
    orientation: {
      horizontal: {
        root: 'top-1/2 h-full w-8 cursor-col-resize',
        line: 'inset-y-0 w-0.5',
      },
      vertical: {
        root: 'left-1/2 h-8 w-full cursor-row-resize',
        line: 'inset-x-0 h-0.5',
      },
    },
    isActive: { true: { handle: 'bg-surface-hover' } },
    isFocusVisible: {
      true: { handle: focusRing.variants.isFocusVisible.true },
      false: { handle: focusRing.variants.isFocusVisible.false },
    },
    isDisabled: {
      true: { root: 'cursor-not-allowed', icon: DISABLED },
    },
  },
});
