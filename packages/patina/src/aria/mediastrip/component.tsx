'use client';

import { tv } from 'tailwind-variants';

import { panScrollTargetStyles } from '../../panscroll/index.js';
import { GridList, type GridListProps } from '../gridlist/index.js';
import { MediaStripCheckerboardContext } from './backdrop.js';
import { rowDropHooks } from './rowdrop.js';

/**
 * The strip's grid: wrapping square tiles (`vertical`), or one row that scrolls sideways
 * (`horizontal`). An empty strip shows its empty state across the whole frame, not in the first
 * cell, as every grid list does (`gridListStyles`). Rows are sized by their tiles, so a strip
 * bounded in height scrolls instead of squeezing its rows. The horizontal row takes `PanScroll`'s
 * target classes, so the mouse can drag it.
 */
export const mediaStripStyles = tv({
  base: 'grid gap-3 p-3',
  variants: {
    orientation: {
      vertical: 'auto-rows-max grid-cols-[repeat(auto-fill,minmax(8rem,1fr))]',
      horizontal: [
        'scrollbar-visible auto-cols-[8rem] grid-flow-col overflow-x-auto',
        panScrollTargetStyles(),
      ],
    },
  },
  defaultVariants: { orientation: 'vertical' },
});

/** React Aria's orientation of a collection: the direction it scrolls. */
type Orientation = 'vertical' | 'horizontal';

/** Removes `K` from every member of a union, which `Omit` on the union itself does not. */
type OmitFromEach<T, K extends PropertyKey> = T extends unknown
  ? Omit<T, K>
  : never;

export type MediaStripProps<T extends object> = OmitFromEach<
  GridListProps<T>,
  'layout' | 'style' | 'shouldSelectOnPressUp'
> & {
  /**
   * The layout: `vertical` wraps the tiles into rows and scrolls vertically, and `horizontal`
   * displays one row that scrolls horizontally. Defaults to `vertical`.
   */
  orientation?: Orientation;
  /**
   * The width of the tiles in pixels. Defaults to at least 128 pixels, extended to fill the row in
   * the `vertical` orientation.
   */
  tileWidth?: number;
  /**
   * Whether a checkerboard is displayed behind the pictures, for transparent pictures or pictures
   * that do not fill the square tile. Defaults to `false`.
   */
  hasCheckerboard?: boolean;
};

/** The inline grid template for a chosen tile width, or none. */
const tileWidthStyle = (orientation: Orientation, tileWidth?: number) => {
  if (tileWidth === undefined) {
    return undefined;
  }
  return orientation === 'horizontal'
    ? { gridAutoColumns: `${tileWidth}px` }
    : {
        gridTemplateColumns: `repeat(auto-fill, minmax(0, min(100%, ${tileWidth}px)))`,
      };
};

/**
 * A collection of square picture tiles with keyboard navigation and selection, as a wrapping grid
 * or a single row. For dragging the row with the mouse, pass its `ref` to `PanScroll`. For
 * reordering, pass `dragAndDropHooks` and set `dragHandle` on the items.
 */
export const MediaStrip = <T extends object>({
  orientation = 'vertical',
  tileWidth,
  hasCheckerboard = false,
  className,
  ...props
}: MediaStripProps<T>) => {
  // One row drops along the row (`rowDropHooks`); wrapping tiles keep React Aria's grid rule. A
  // strip given files (`fileDrop`) takes drops only on the strip as a whole, where the axis does
  // not matter, so its hooks go on as they are. Built each render: React Aria's `GridList` makes a
  // new rule from the hooks on every render, and Patina's `GridList` spreads them into a new
  // object.
  const { dragAndDropHooks } = props;
  const rowHooks =
    dragAndDropHooks && orientation === 'horizontal'
      ? rowDropHooks(dragAndDropHooks)
      : undefined;
  const listProps =
    rowHooks && props.fileDrop === undefined
      ? { ...props, dragAndDropHooks: rowHooks }
      : props;
  return (
    <MediaStripCheckerboardContext value={hasCheckerboard}>
      <GridList
        {...listProps}
        layout='grid'
        orientation={orientation}
        shouldSelectOnPressUp
        style={tileWidthStyle(orientation, tileWidth)}
        className={mediaStripStyles({ orientation, className })}
      />
    </MediaStripCheckerboardContext>
  );
};
