'use client';

import type { Ref } from 'react';
import {
  GridListItem as AriaGridListItem,
  type GridListItemProps as AriaGridListItemProps,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { rowStateStyles } from '../../internal/itemstate.js';
import { lookOf } from '../../internal/looks.js';
import {
  gridListDropTargetOutline,
  gridListRowDropLine,
} from './dropindicator.js';

export const gridListItemStyles = tv({
  // The shared row states (`internal/itemstate.ts`): the focus ring, the hover and selected fills,
  // the selected row's start bar, and the disabled look.
  extend: rowStateStyles,
  // A line stands between two rows, drawn above every row after the first, and the first and last
  // rows take the frame's rounding by being the first and last of the rows: a paged list ends with
  // React Aria's load-more element, so no item is ever the last child, and a rule that looks for
  // one never applies. "The rows" are the items, which carry `data-key`: React Aria's drop
  // indicator rows do not, so they never move a row's rounding or divider while one is shown. The
  // start padding is 2px less than the end's, for the edge that carries the selected bar.
  base: [
    'border-surface-border text-surface-foreground relative flex cursor-default gap-3 py-3 ps-3.5 pe-4 text-sm select-none [&:nth-child(1_of_[role=row][data-key])]:rounded-t-lg [&:nth-last-child(1_of_[role=row][data-key])]:rounded-b-lg [[role=row][data-key]~&]:border-t',
    gridListRowDropLine,
  ],
  variants: {
    // A drop onto the row draws `gridListDropTargetOutline` (dropindicator.tsx); a drop between rows
    // draws the insertion line instead.
    // Its classes are a compound variant below, so they come after the focus ring's `outline-0`;
    // while a drop is over a focused item, the dashed outline stands in for the focus ring.
    isDropTarget: { true: '', false: '' },
  },
  compoundVariants: [
    {
      isDropTarget: true,
      class: gridListDropTargetOutline,
    },
  ],
});

export type GridListItemProps = Omit<AriaGridListItemProps, 'className'> & {
  /** Additional class names for layout, such as margins. */
  className?: string;
  /** A ref to the element of the item. */
  ref?: Ref<HTMLDivElement>;
};

/**
 * An item of a `GridList` with custom content. Set `textValue` when the content is not plain text.
 */
export const GridListItem = ({
  ref,
  children,
  className,
  textValue,
  ...rest
}: GridListItemProps) => (
  <AriaGridListItem
    {...rest}
    ref={ref}
    textValue={
      textValue ?? (typeof children === 'string' ? children : undefined)
    }
    className={(renderProps) =>
      gridListItemStyles({ ...lookOf(renderProps), className })
    }
  >
    {children}
  </AriaGridListItem>
);
