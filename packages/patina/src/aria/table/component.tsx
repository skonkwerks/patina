'use client';

import { type ReactNode, useCallback, useRef, useState } from 'react';
import {
  ResizableTableContainer,
  type ResizableTableContainerProps,
  Table as AriaTable,
  type TableProps as AriaTableProps,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { focusRing } from '../../internal/focus.js';
import {
  BodyStatusContext,
  ColumnResizingContext,
  type TableEmptyState,
  TableLookContext,
} from './context.js';
import { LoadMoreBar, type TableLoadMore } from './loadmore.js';
import { TableScrollbar } from './scrollbar.js';
import { type StickyColumns, useStickyColumns } from './sticky.js';

/**
 * The frame around the table: the tools row above it, where the error notice stands, the bordered
 * box, the scroller inside it, the pending status.
 */
export const tableFrameStyles = tv({
  slots: {
    root: 'flex min-h-0 flex-col gap-3',
    // Cloudscape's tools row: the filter at the start, growing to fill the row (from its content's
    // width where the browser takes `fit-content` as a flex basis, as Cloudscape guards it); the
    // pagination and the preferences' control at the end. Where the row is narrower than
    // Cloudscape's small breakpoint (688px), the filter takes a row of its own and the end wraps
    // under it.
    tools: '@container flex flex-wrap items-end gap-x-5 gap-y-2',
    filter:
      'max-w-full flex-[1_1_auto] supports-[flex-basis:fit-content]:flex-[1_1_fit-content] @max-[43rem]:basis-full',
    // The row's end: the pagination, then the preferences' control, with a line between them.
    end: 'ms-auto flex items-center',
    pagination: 'flex',
    preferences:
      'not-first:border-surface-border flex not-first:ms-2 not-first:border-s not-first:ps-2',
    frame:
      'bg-surface border-surface-border w-full overflow-clip rounded-lg border',
    // The table scrolls sideways inside its frame when its columns are wider than the frame, as
    // Cloudscape's does. A scroller is the scroll root React Aria's load-more row would watch, and
    // as it grows with the rows, that row would always count as in view and read every page by
    // itself; so a paged table reads its next page from the bar's button instead. Its own scrollbar
    // is hidden: the table's sticky scrollbar under it takes its place (`tableScrollbarStyles`).
    // It keeps its sticky columns' stacking to itself, so they stay under the sticky scrollbar.
    scroller:
      'isolate [scrollbar-width:none] overflow-x-auto [&::-webkit-scrollbar]:hidden',
    // Around the scroller alone, for the sticky columns' edges, which stand over it and do not scroll.
    viewport: 'relative',
    // The edge beside the sticky columns: a faint line and a soft shadow on the columns scrolled
    // under it, drawn once for the whole height. A browser draws no box shadow on a cell of a table
    // whose borders collapse. It shows only while something is scrolled under it (`sticky.ts`).
    startEdge:
      'border-control-border/40 pointer-events-none absolute inset-y-0 start-(--patina-sticky-start-width,0px) w-3 border-s bg-linear-to-r from-black/12 to-transparent opacity-(--patina-sticky-start-edge,0) rtl:bg-linear-to-l dark:from-black/40',
    endEdge:
      'border-control-border/40 pointer-events-none absolute inset-y-0 end-(--patina-sticky-end-width,0px) w-3 border-e bg-linear-to-l from-black/12 to-transparent opacity-(--patina-sticky-end-edge,0) rtl:bg-linear-to-r dark:from-black/40',
    pending: 'text-surface-foreground-muted p-4',
  },
});

/** The table element, which carries the shared focus ring. */
export const tableStyles = tv({
  extend: focusRing,
  base: 'text-surface-foreground w-full border-collapse text-sm',
  variants: {
    // A resizable table lays its columns out at the widths React Aria gives them; any other table
    // sizes each column to its content within the sizes the column sets, as Cloudscape's does.
    allowsColumnResizing: { true: 'table-fixed', false: 'table-auto' },
  },
});

export type TableProps = Omit<AriaTableProps, 'className'> & {
  /** The accessible name. */
  'aria-label': string;
  /** The properties of the `EmptyState` displayed when the table has no rows, or custom content. */
  emptyState: TableEmptyState;
  /**
   * A control that opens the preferences of the table, such as `CollectionPreferences`, displayed
   * above the table.
   */
  preferences?: ReactNode;
  /** Whether the text of cells wraps. Otherwise, it is truncated. Defaults to `false`. */
  allowsWrapping?: boolean;
  /** Whether every other row has a background. Defaults to `false`. */
  isStriped?: boolean;
  /**
   * Whether every other column has a background, for reading down the columns of a wide table. The
   * selection column is not counted. With `isStriped`, the two patterns overlap. Defaults to
   * `false`.
   */
  hasStripedColumns?: boolean;
  /** Whether the rows have less vertical padding. Defaults to `false`. */
  isCompact?: boolean;
  /**
   * The columns at the start and the end that remain visible while the others scroll horizontally.
   * When the table is too narrow to display other columns beside them, all columns scroll. Defaults
   * to none.
   */
  stickyColumns?: StickyColumns;
  /**
   * An error displayed above the table, such as a `LoadFailure`. While it is set, the empty state
   * is not displayed, and existing rows remain visible.
   */
  error?: ReactNode;
} & (
    | {
        /**
         * A search field above the table, such as `TextFilter`. It cannot be combined with
         * `loadMore`.
         */
        filter?: ReactNode;
        /**
         * The page navigation above the table, such as `Pagination`. It cannot be combined with
         * `loadMore`.
         */
        pagination?: ReactNode;
        loadMore?: undefined;
      }
    | {
        /**
         * Displays a button under the rows that loads the next page. Omit it when all rows are
         * loaded.
         */
        loadMore?: TableLoadMore;
        filter?: undefined;
        pagination?: undefined;
      }
  ) &
  (
    | { isPending?: false; pendingText?: undefined }
    | {
        /**
         * Whether the rows are loading for the first time. `pendingText` is displayed instead of
         * the empty state.
         */
        isPending: boolean;
        /**
         * The text displayed while `isPending` is `true`, such as "Loading invoices". Required with
         * `isPending`.
         */
        pendingText: string;
      }
  ) &
  (
    | {
        allowsColumnResizing?: false;
        onResizeStart?: undefined;
        onResize?: undefined;
        onResizeEnd?: undefined;
      }
    | {
        /** Whether users can change the width of the columns. Defaults to `false`. */
        allowsColumnResizing: true;
        /** Called with the widths of the columns when the user starts resizing. */
        onResizeStart?: ResizableTableContainerProps['onResizeStart'];
        /** Called with the widths of the columns while the user is resizing. */
        onResize?: ResizableTableContainerProps['onResize'];
        /** Called with the widths of the columns when the user finishes resizing, such as to store them. */
        onResizeEnd?: ResizableTableContainerProps['onResizeEnd'];
      }
  );

/**
 * A table of items for comparing their properties. It scrolls horizontally when the columns do not
 * fit.
 */
export const Table = ({
  emptyState,
  error,
  filter,
  pagination,
  preferences,
  allowsWrapping = false,
  isStriped = false,
  hasStripedColumns = false,
  isCompact = false,
  stickyColumns,
  loadMore,
  isPending = false,
  pendingText,
  allowsColumnResizing = false,
  onResizeStart,
  onResize,
  onResizeEnd,
  children,
  ...rest
}: TableProps) => {
  const frame = tableFrameStyles();
  const tableRef = useRef<HTMLTableElement>(null);
  // The table and its scroller as elements, for the scrollbar, which watches them: switching
  // `allowsColumnResizing` replaces both.
  const [tableElement, setTableElement] = useState<HTMLTableElement | null>(
    null,
  );
  const [scroller, setScroller] = useState<HTMLDivElement | null>(null);
  const [viewport, setViewport] = useState<HTMLDivElement | null>(null);
  // One callback ref sets both: `tableRef` for `LoadMoreBar`, which reads the table after a commit,
  // from its cleanup, and needs the element then rather than one a render captured; and the state
  // for the scrollbar. Memoized, so React does not call a new ref with null and then the element on
  // every render, setting the state each time.
  const setTable = useCallback((element: HTMLTableElement | null) => {
    tableRef.current = element;
    setTableElement(element);
  }, []);
  const { selectionMode = 'none', selectionBehavior = 'toggle' } = rest;
  const hasSelectionColumn =
    selectionMode !== 'none' && selectionBehavior === 'toggle';
  const { first: firstCount = 0, last = 0 } = stickyColumns ?? {};
  const first =
    firstCount > 0 && hasSelectionColumn ? firstCount + 1 : firstCount;
  const columnCount = useStickyColumns({
    viewport,
    scroller,
    table: tableElement,
    first,
    last,
  });
  const table = (
    <AriaTable
      {...rest}
      ref={setTable}
      className={(renderProps) =>
        tableStyles({ ...renderProps, allowsColumnResizing })
      }
    >
      <TableLookContext
        value={{
          allowsWrapping,
          isStriped,
          hasStripedColumns,
          isCompact,
          sticky: { first, last, columnCount },
        }}
      >
        <BodyStatusContext
          value={{
            emptyState,
            // The props give the text whenever the table is pending; destructuring loses that
            // pairing.
            pendingText: isPending ? pendingText : undefined,
            hasFailed: Boolean(error),
          }}
        >
          {children}
        </BodyStatusContext>
      </TableLookContext>
    </AriaTable>
  );
  const hasTools =
    filter !== undefined ||
    pagination !== undefined ||
    preferences !== undefined;
  const hasEnd = pagination !== undefined || preferences !== undefined;
  return (
    <div className={frame.root()}>
      {hasTools && (
        <div className={frame.tools()}>
          {filter !== undefined && (
            <div className={frame.filter()}>{filter}</div>
          )}
          {hasEnd && (
            <div className={frame.end()}>
              {pagination !== undefined && (
                <div className={frame.pagination()}>{pagination}</div>
              )}
              {preferences !== undefined && (
                <div className={frame.preferences()}>{preferences}</div>
              )}
            </div>
          )}
        </div>
      )}
      {error}
      <div className={frame.frame()}>
        <div ref={setViewport} className={frame.viewport()}>
          <ColumnResizingContext value={allowsColumnResizing}>
            {allowsColumnResizing ? (
              <ResizableTableContainer
                ref={setScroller}
                onResizeStart={onResizeStart}
                onResize={onResize}
                onResizeEnd={onResizeEnd}
                className={frame.scroller()}
              >
                {table}
              </ResizableTableContainer>
            ) : (
              <div ref={setScroller} className={frame.scroller()}>
                {table}
              </div>
            )}
          </ColumnResizingContext>
          {first > 0 && <div aria-hidden className={frame.startEdge()} />}
          {last > 0 && <div aria-hidden className={frame.endEdge()} />}
        </div>
        <TableScrollbar scroller={scroller} table={tableElement} />
        {loadMore && <LoadMoreBar loadMore={loadMore} tableRef={tableRef} />}
      </div>
    </div>
  );
};
