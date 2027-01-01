'use client';

import {
  DropZone,
  type DropZoneProps as AriaDropZoneProps,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { focusRing } from '../../internal/focus.js';

/**
 * The drop surface's outline: the primary color while a drag is over it, and the shared focus
 * ring while React Aria's visually hidden drop button, its first Tab stop and the target of a
 * keyboard drop or a paste, has the keyboard's focus (`isFocusVisible`), since nothing else shows
 * that focus. The drag's outline is in `compoundVariants`, so it wins over the ring's while both
 * hold, as during a keyboard drag onto it.
 */
export const dropTargetStyles = tv({
  // `relative`: React Aria's visually hidden parts inside are placed against it, not
  // the page, which they would stretch below the window from their place in a scrolled page.
  base: 'relative rounded outline-offset-2',
  variants: {
    isFocusVisible: {
      true: focusRing({ isFocusVisible: true }),
      false: focusRing({ isFocusVisible: false }),
    },
    isDropTarget: { true: '', false: '' },
  },
  compoundVariants: [
    { isDropTarget: true, class: 'outline-primary outline-2' },
  ],
});

export type DropTargetProps = Omit<AriaDropZoneProps, 'className'> & {
  /** Additional class names for layout, such as margins. */
  className?: string;
};

/**
 * An area that accepts dropped files around existing content. It has no appearance of its own
 * except while files are dragged over it.
 */
export const DropTarget = ({ className, ...props }: DropTargetProps) => (
  <DropZone
    {...props}
    className={({ isDropTarget, isFocusVisible }) =>
      dropTargetStyles({ isDropTarget, isFocusVisible, className })
    }
  />
);
