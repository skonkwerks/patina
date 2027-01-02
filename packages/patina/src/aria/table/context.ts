'use client';

import { createContext, type ReactNode } from 'react';

import type { EmptyStateProps } from '../../emptystate/index.js';
import type { StickyLayout } from './sticky.js';

/**
 * A table's empty state: the `EmptyState` control's props, or content of the app's own. Never
 * nothing (`undefined`, `null` or a boolean), which would draw a blank box where the empty state
 * says what is empty.
 */
export type TableEmptyState =
  EmptyStateProps | Exclude<ReactNode, boolean | null | undefined>;

/** What the body shows while it has no rows, which the table is given and its body draws. */
type BodyStatus = Readonly<{
  emptyState: TableEmptyState;
  pendingText: string | undefined;
  hasFailed: boolean;
}>;

export const BodyStatusContext = createContext<BodyStatus | null>(null);

/** How the table is drawn, which its rows, cells and headings read. */
type TableLook = Readonly<{
  /** Whether a cell wraps its text unless it says otherwise. */
  allowsWrapping: boolean;
  /** Whether every other row is drawn on a faint fill. */
  isStriped: boolean;
  /** Whether every other column is drawn on a faint fill. */
  hasStripedColumns: boolean;
  /** Whether the rows stand closer together, with less room above and below their text. */
  isCompact: boolean;
  /** The columns that stay in place while the table scrolls sideways. */
  sticky: StickyLayout;
  /** Whether the header row remains visible while the rows scroll. */
  hasStickyHeader: boolean;
  /** Whether only the rows in view are drawn, as boxes that fill the places React Aria gives them. */
  isVirtualized: boolean;
}>;

export const TableLookContext = createContext<TableLook>({
  allowsWrapping: false,
  isStriped: false,
  hasStripedColumns: false,
  isCompact: false,
  sticky: { first: 0, last: 0, columnCount: 0 },
  hasStickyHeader: false,
  isVirtualized: false,
});

/**
 * Scrolls a table with a sticky header to its first row, which the `Pagination` in its slot calls as
 * the user selects a page; null outside that slot.
 */
export const ScrollToTopContext = createContext<(() => void) | null>(null);

/** Whether the table's columns can be resized, which its columns read to draw their resizers. */
export const ColumnResizingContext = createContext(false);
