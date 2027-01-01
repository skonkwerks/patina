'use client';

import {
  GridListLoadMoreItem,
  type GridListLoadMoreItemProps,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { ProgressBar } from '../progressbar/index.js';

export const gridListLoadMoreStyles = tv({ base: 'col-span-full p-3' });

export type GridListLoadMoreProps = Omit<
  GridListLoadMoreItemProps,
  'children'
> & {
  /** The accessible name of the progress indicator displayed while `isLoading` is `true`. */
  pendingText: string;
};

/**
 * The end of a `GridList` that loads items in pages. `onLoadMore` is called when the user scrolls
 * to it.
 */
export const GridListLoadMore = ({
  pendingText,
  className,
  ...rest
}: GridListLoadMoreProps) => (
  <GridListLoadMoreItem
    {...rest}
    className={gridListLoadMoreStyles({ className })}
  >
    <ProgressBar isIndeterminate aria-label={pendingText} />
  </GridListLoadMoreItem>
);
