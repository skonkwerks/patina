import { tv } from 'tailwind-variants';

import { DISABLED } from '../../internal/disabled.js';

/**
 * A star rating's look: its stars in a row, a set star filled in the primary color and the others
 * as outlines in the muted foreground, with the shared focus ring around the row for keyboard focus
 * (`focusRing`, given React Aria's focus-visible state, as every control draws it). While the mouse
 * is over a star, the stars show what a press would set; while pending, a spinner stands in the
 * square after the stars, which a rating that can be pending always keeps, with the progress
 * cursor, as a pending toggle's. `sm` (12px stars) is for a read-only rating in a small space, such
 * as a grid tile; `md` (16px) is the control's size, beside the controls of a row or a viewer.
 */
export const starRatingStyles = tv({
  slots: {
    root: 'inline-flex shrink-0 items-center rounded-sm',
    star: 'text-surface-foreground-muted shrink-0',
    filled: 'text-primary shrink-0',
    pending: 'text-surface-foreground-muted flex shrink-0 items-center',
  },
  variants: {
    size: {
      sm: {
        root: 'gap-0.5',
        star: 'size-3',
        filled: 'size-3',
        pending: 'size-3.5',
      },
      md: {
        root: 'gap-1',
        star: 'size-4',
        filled: 'size-4',
        pending: 'size-4',
      },
    },
    isInteractive: { true: { root: 'cursor-pointer' } },
    isDisabled: { true: { root: DISABLED } },
    isPending: { true: { root: 'cursor-progress' } },
  },
  defaultVariants: { size: 'md', isInteractive: true },
});
