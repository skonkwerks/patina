'use client';

import {
  IconCaretDown,
  IconCaretDownFilled,
  IconCaretUpFilled,
} from '@tabler/icons-react';
import { use } from 'react';
import {
  Column as AriaColumn,
  type ColumnProps as AriaColumnProps,
  ColumnResizer,
  type SortDirection,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { focusRing } from '../../internal/focus.js';
import { type Align, align } from './align.js';
import { ColumnResizingContext, TableLookContext } from './context.js';

/** The narrowest a column of a resizable or virtualized table gets unless it says otherwise. */
const LAYOUT_MIN_WIDTH = 120;

export const tableColumnStyles = tv({
  // The heading's classes are the top-level `base`, beside the `title` slot: in tailwind-variants
  // 3.3.1 a slot named `base` would drop `focusRing`'s base, and with it the shared ring's color.
  extend: focusRing,
  // Positioned, for the resizer at its end edge.
  base: [
    'relative px-4 align-middle text-xs font-medium whitespace-nowrap',
    // A heading of a sticky header is never behind it, whatever the scroller's padding says.
    'scroll-mt-[calc(-1*var(--patina-sticky-header-height,0px))] **:scroll-mt-[calc(-1*var(--patina-sticky-header-height,0px))]',
    // A sticky heading, which the table marks (`sticky.ts`): opaque, as a sticky cell is.
    'data-sticky:not-data-hovered:bg-neutral data-sticky:sticky data-sticky:z-20',
    'data-[sticky=end]:scroll-me-[calc(-1*var(--patina-sticky-end-width,0px))] data-[sticky=start]:scroll-ms-[calc(-1*var(--patina-sticky-start-width,0px))]',
    'data-[sticky=end]:**:scroll-me-[calc(-1*var(--patina-sticky-end-width,0px))] data-[sticky=start]:**:scroll-ms-[calc(-1*var(--patina-sticky-start-width,0px))]',
  ],
  slots: {
    // Cut where the column ends, which a resizable column can be dragged narrower than its text.
    title: 'block truncate',
    // At the heading's end whatever the column's alignment, as Cloudscape's, clear of the resizer.
    sortMark:
      'pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2',
  },
  variants: {
    align,
    // A sortable heading is pressed to sort: it keeps room at its end for the sort mark, and takes
    // the neutral fill's hover, as a neutral button does.
    allowsSorting: { true: 'cursor-pointer pe-9' },
    isHovered: { true: 'bg-neutral-hover' },
    // The headings stand as close together as the rows.
    isCompact: { false: 'py-3', true: 'py-1.5' },
    // It fills the place React Aria gives it, which cuts what stands outside.
    isVirtualized: { true: 'h-full content-center' },
  },
  defaultVariants: { align: 'start', isCompact: false },
});

/**
 * The resizer at the end edge of a resizable column's heading: a line in the header's text color,
 * which turns primary and wider while it is hovered or dragged. It stands half over the next
 * heading, so the pointer finds it on either side of the line, and takes no touch scrolling. The
 * last column's stands inside the table, 2px in from its end, so it adds nothing to the table's
 * width to scroll, and its focus ring ends at the frame's edge. So
 * does one before a sticky heading, which would cover the half that stands over it.
 */
export const columnResizerStyles = tv({
  extend: focusRing,
  base: 'before:bg-neutral-foreground absolute inset-y-0 -end-1 z-10 flex w-2 cursor-col-resize touch-none justify-center outline-offset-0 before:my-2.5 before:w-px in-[div[role=columnheader]]:end-0.5 in-[th:has(+th[data-sticky])]:end-0.5 in-[th:last-child]:end-0.5',
  variants: {
    isHovered: { true: 'before:bg-primary before:w-0.5' },
    isResizing: { true: 'before:bg-primary before:w-0.5' },
  },
});

/** A size as CSS: a number is pixels, a percentage stays one; an `fr` share needs a resizable table. */
const cssSize = (size: AriaColumnProps['width'] | undefined) => {
  if (typeof size === 'number') {
    return `${String(size)}px`;
  }
  if (size === null || size === undefined || size.endsWith('fr')) {
    return undefined;
  }
  return size.endsWith('%') ? size : `${size}px`;
};

/**
 * The mark at a sortable heading's end, as Cloudscape's: an outlined caret while the column is not
 * the one sorted, a filled caret pointing up while it is sorted ascending, and down while
 * descending. The heading's `aria-sort` states the same to assistive technology.
 */
const sortMark = (direction: SortDirection | undefined, className: string) => {
  if (direction === 'ascending') {
    return <IconCaretUpFilled className={className} aria-hidden />;
  }
  if (direction === 'descending') {
    return <IconCaretDownFilled className={className} aria-hidden />;
  }
  return <IconCaretDown className={className} aria-hidden />;
};

export type ColumnProps = Omit<
  AriaColumnProps,
  | 'className'
  | 'children'
  | 'style'
  | 'width'
  | 'defaultWidth'
  | 'minWidth'
  | 'maxWidth'
> & {
  /** The heading of the column. */
  children: string;
  /** The alignment of the heading. Use `end` for numbers. Defaults to `start`. */
  align?: Align;
  /**
   * The width, as a number of pixels or a percentage. In a table with `allowsColumnResizing` or
   * `isVirtualized`, it can also be a share of the remaining width, such as `1fr`. With
   * `allowsColumnResizing`, it is controlled: update it in `onResize`, or the column does not change
   * size.
   */
  width?: AriaColumnProps['width'];
  /**
   * The initial width, in the same units as `width`. Users can change it in a table with
   * `allowsColumnResizing`. To restore stored widths, pass them here.
   */
  defaultWidth?: AriaColumnProps['defaultWidth'];
  /**
   * The minimum width, as a number of pixels or a percentage. Defaults to `120` in a table with
   * `allowsColumnResizing` or `isVirtualized`.
   */
  minWidth?: AriaColumnProps['minWidth'];
  /**
   * The maximum width, as a number of pixels or a percentage. It applies only in a table with
   * `allowsColumnResizing` or `isVirtualized`.
   */
  maxWidth?: AriaColumnProps['maxWidth'];
};

/**
 * A column header of a `Table`. Set `isRowHeader` for the column that names the rows, and
 * `allowsSorting` for a sortable column.
 */
export const Column = ({
  children,
  align,
  width,
  defaultWidth,
  minWidth,
  maxWidth,
  ...rest
}: ColumnProps) => {
  const isResizable = use(ColumnResizingContext);
  const { isCompact, isVirtualized } = use(TableLookContext);
  // React Aria lays out the columns of these tables, and the browser those of any other.
  const hasLayout = isResizable || isVirtualized;
  const styles = tableColumnStyles({ align });
  return (
    <AriaColumn
      {...rest}
      // React Aria focuses a heading's first control by default, which in a resizable table is the
      // resizer; a sortable heading is itself the control, so it takes the focus as a cell.
      focusMode={rest.focusMode ?? (rest.allowsSorting ? 'cell' : undefined)}
      textValue={rest.textValue ?? children}
      width={width}
      defaultWidth={defaultWidth}
      minWidth={hasLayout ? (minWidth ?? LAYOUT_MIN_WIDTH) : minWidth}
      maxWidth={maxWidth}
      // React Aria sizes a column only in a resizable or virtualized table, so any other table gives the sizes to
      // the heading as CSS, which sizes the whole column. Not `maxWidth`: a browser widens a column
      // to its content whatever its heading's `max-width` says.
      style={
        hasLayout
          ? undefined
          : {
              width: cssSize(width ?? defaultWidth),
              minWidth: cssSize(minWidth),
            }
      }
      className={(renderProps) =>
        tableColumnStyles({
          ...renderProps,
          align,
          isCompact,
          isVirtualized,
        }).base()
      }
    >
      {({ allowsSorting, sortDirection }) => (
        <>
          <span className={styles.title()}>{children}</span>
          {allowsSorting && sortMark(sortDirection, styles.sortMark())}
          {isResizable && (
            <ColumnResizer
              className={(renderProps) => columnResizerStyles(renderProps)}
            />
          )}
        </>
      )}
    </AriaColumn>
  );
};
