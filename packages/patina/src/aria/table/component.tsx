'use client';

import {
  type CSSProperties,
  type ReactNode,
  useCallback,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ResizableTableContainer,
  type ResizableTableContainerProps,
  Table as AriaTable,
  type TableProps as AriaTableProps,
  Virtualizer,
} from 'react-aria-components';

import { lookOf } from '../../internal/looks.js';
import { ScrollBars } from '../../scrollbars/bars.js';
import {
  BodyStatusContext,
  ColumnResizingContext,
  ScrollToTopContext,
  type TableEmptyState,
  TableLookContext,
} from './context.js';
import { LoadMoreBar, type TableLoadMore } from './loadmore.js';
import { TableScrollbar } from './scrollbar.js';
import { type StickyColumns, useStickyColumns } from './sticky.js';
import { useStickyHeader } from './stickyheader.js';
import { tableFrameStyles, tableStyles } from './styles.js';
import { VirtualTableLayout } from './virtuallayout.js';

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
    | {
        /**
         * Whether only the rows in view are rendered, for a table of more than several hundred rows.
         * Columns without a `width` share the width equally instead of fitting their content. The
         * search of the browser and printing reach only the rendered rows. Use it with
         * `hasStickyHeader`, so that the rows scroll inside the table. It cannot be combined with
         * `loadMore`. Defaults to `false`.
         */
        isVirtualized?: boolean;
        loadMore?: undefined;
      }
    | { isVirtualized?: false }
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
    | { hasStickyHeader?: false; maxHeight?: undefined }
    | {
        /**
         * Whether the header row remains visible while the rows scroll inside the table. The table
         * is as tall as its container at most, or as `maxHeight`. Defaults to `false`.
         */
        hasStickyHeader: boolean;
        /**
         * The maximum height of the table, including the controls above it, as a number of pixels
         * or a CSS length such as `60dvh`. Requires `hasStickyHeader`. Defaults to the height of
         * the container.
         */
        maxHeight?: number | string;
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

/** The height as the variable the root's styles read, so that print can lay out every row. */
const heightStyle = (
  maxHeight: number | string | undefined,
): (CSSProperties & { '--patina-table-max-height': string }) | undefined =>
  maxHeight === undefined
    ? undefined
    : {
        '--patina-table-max-height':
          typeof maxHeight === 'number' ? `${String(maxHeight)}px` : maxHeight,
      };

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
  hasStickyHeader = false,
  maxHeight,
  isVirtualized = false,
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
  const frame = tableFrameStyles({ hasStickyHeader, isVirtualized });
  const tableRef = useRef<HTMLTableElement>(null);
  // The table and its scroller as elements, for the scrollbar, which watches them: switching
  // `allowsColumnResizing` replaces both.
  const [tableElement, setTableElement] = useState<HTMLTableElement | null>(
    null,
  );
  const [scroller, setScroller] = useState<HTMLElement | null>(null);
  const [viewport, setViewport] = useState<HTMLDivElement | null>(null);
  // One callback ref sets both: `tableRef` for `LoadMoreBar`, which reads the table after a commit,
  // from its cleanup, and needs the element then rather than one a render captured; and the state
  // for the scrollbar. Memoized, so React does not call a new ref with null and then the element on
  // every render, setting the state each time.
  const setTable = useCallback(
    (element: HTMLTableElement | null) => {
      tableRef.current = element;
      setTableElement(element);
      // A virtualized table scrolls its rows itself, as React Aria measures the table.
      if (isVirtualized) {
        setScroller(element);
      }
    },
    [isVirtualized],
  );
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
  useStickyHeader({
    viewport,
    scroller,
    table: hasStickyHeader ? tableElement : null,
  });
  const layoutOptions = useMemo(
    () => ({
      estimatedRowHeight: isCompact ? 33 : 45,
      estimatedHeadingHeight: isCompact ? 28 : 40,
      first,
      last,
    }),
    [isCompact, first, last],
  );
  const ariaTable = (
    <AriaTable
      {...rest}
      ref={setTable}
      className={(renderProps) =>
        tableStyles({
          ...lookOf(renderProps),
          allowsColumnResizing,
          className: isVirtualized ? frame.scroller() : undefined,
        })
      }
    >
      <TableLookContext
        value={{
          allowsWrapping,
          isStriped,
          hasStripedColumns,
          isCompact,
          sticky: { first, last, columnCount },
          hasStickyHeader,
          isVirtualized,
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
  const table = isVirtualized ? (
    <Virtualizer layout={VirtualTableLayout} layoutOptions={layoutOptions}>
      {ariaTable}
    </Virtualizer>
  ) : (
    <div ref={setScroller} className={frame.scroller()}>
      {ariaTable}
    </div>
  );
  const hasTools =
    filter !== undefined ||
    pagination !== undefined ||
    preferences !== undefined;
  const hasEnd = pagination !== undefined || preferences !== undefined;
  return (
    <div className={frame.root()} style={heightStyle(maxHeight)}>
      {hasTools && (
        <div className={frame.tools()}>
          {filter !== undefined && (
            <div className={frame.filter()}>{filter}</div>
          )}
          {hasEnd && (
            <div className={frame.end()}>
              {pagination !== undefined && (
                <div className={frame.pagination()}>
                  <ScrollToTopContext
                    value={() =>
                      scroller?.scrollTo({ top: 0, behavior: 'instant' })
                    }
                  >
                    {pagination}
                  </ScrollToTopContext>
                </div>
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
                // React Aria watches the width of the scroller it first finds, which is the table
                // itself while it is virtualized.
                key={isVirtualized ? 'virtualized' : 'table'}
                ref={isVirtualized ? undefined : setScroller}
                onResizeStart={onResizeStart}
                onResize={onResize}
                onResizeEnd={onResizeEnd}
                className={isVirtualized ? frame.viewport() : frame.scroller()}
              >
                {isVirtualized ? table : ariaTable}
              </ResizableTableContainer>
            ) : (
              table
            )}
          </ColumnResizingContext>
          {first > 0 && <div aria-hidden className={frame.startEdge()} />}
          {last > 0 && <div aria-hidden className={frame.endEdge()} />}
          {hasStickyHeader && <ScrollBars scroller={scroller} />}
        </div>
        <TableScrollbar
          scroller={scroller}
          table={tableElement}
          hasStickyHeader={hasStickyHeader}
        />
        {loadMore && <LoadMoreBar loadMore={loadMore} tableRef={tableRef} />}
      </div>
    </div>
  );
};
