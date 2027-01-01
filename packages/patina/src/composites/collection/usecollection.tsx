'use client';

import { useCallback, useState } from 'react';
import {
  type Key,
  type SortDescriptor,
  useFilter,
  useLocale,
} from 'react-aria-components';

import { Button } from '../../aria/button/index.js';
import type { TableEmptyState } from '../../aria/table/index.js';
import { focusPageHeading } from '../../header/index.js';
import { useMessages } from '../../internal/messages.js';
import { compareByField, matchRows, pageRows, sortRows } from './rows.js';

/** The search of `useCollection`. */
export type UseCollectionFiltering<T extends object> = {
  /** The fields to search. Defaults to all fields with a string or number value. */
  fields?: readonly (keyof T)[];
  /**
   * The empty state displayed when no row matches. A function receives `clearSearch` for a custom
   * button; it also moves focus to the page heading, because the button is removed when rows are
   * displayed again. Defaults to the `collection` messages with a button that clears the search.
   */
  noMatchState?:
    | TableEmptyState
    | ((actions: UseCollectionNoMatchActions) => TableEmptyState);
};

/** The actions passed to a `noMatchState` function. */
export type UseCollectionNoMatchActions = {
  /** Clears the search and moves focus to the page heading. */
  clearSearch: () => void;
};

/** The sorting of `useCollection`. */
export type UseCollectionSorting<T extends object> = {
  /** The initial sort. Defaults to the order of `items`. */
  defaultSortDescriptor?: SortDescriptor;
  /**
   * Compares two rows by a column, in ascending order. Defaults to the field with the `id` of the
   * column: numbers and dates by value, text in the order of the current locale.
   */
  compare?: (a: T, b: T, column: Key) => number;
};

/** The pagination of `useCollection`. */
export type UseCollectionPagination = {
  /** The number of rows per page, `1` or more. */
  pageSize: number;
};

/** The options of `useCollection`. */
export type UseCollectionOptions<T extends object> = {
  /** The empty state displayed when `items` is empty. */
  emptyState: TableEmptyState;
  /** Configures the search. */
  filtering?: UseCollectionFiltering<T>;
  /** Configures the sorting. */
  sorting?: UseCollectionSorting<T>;
  /** Enables pagination. Without it, all rows are on one page. */
  pagination?: UseCollectionPagination;
};

/** The value returned by `useCollection`. */
export type UseCollectionResult<T extends object> = {
  /** The rows of the current page, filtered and sorted. */
  items: T[];
  /** The number of rows that match the search, on all pages. */
  matchCount: number;
  /** The properties for `Table`. */
  tableProps: UseCollectionTableProps;
  /** The properties for `TextFilter`. Add a `label`. */
  filterProps: UseCollectionFilterProps;
  /** The properties for `Pagination`. Add an `aria-label`. */
  paginationProps: UseCollectionPaginationProps;
  /** Clears the search and returns to the first page. Focus does not move. */
  clearSearch: () => void;
};

/** The properties that `useCollection` returns for `Table`. */
export type UseCollectionTableProps = {
  /** The empty state: `emptyState`, or `noMatchState` during a search. */
  emptyState: TableEmptyState;
  /** The current sort. */
  sortDescriptor: SortDescriptor | undefined;
  /** Changes the sort and returns to the first page. */
  onSortChange: (sort: SortDescriptor) => void;
};

/** The properties that `useCollection` returns for `TextFilter`. */
export type UseCollectionFilterProps = {
  /** The search text. */
  value: string;
  /** Changes the search text and returns to the first page. */
  onChange: (value: string) => void;
  /** The number of matches as text, such as "3 matches". */
  countText: string;
};

/** The properties that `useCollection` returns for `Pagination`. */
export type UseCollectionPaginationProps = {
  /** The current page, starting at `1`. */
  page: number;
  /** The number of pages. */
  pageCount: number;
  /** Changes the page. */
  onChange: (page: number) => void;
};

/**
 * Filters, sorts and paginates rows in the browser, for a table whose data is loaded in full.
 * Spread the returned properties on `Table`, `TextFilter` and `Pagination`. The search ignores
 * case and accents. A new search or sort returns to the first page. The page is kept when `items`
 * changes, including while it is empty. To start again with other data, set a `key` on the calling
 * component. The returned functions are the same on every render. The hook does not manage
 * selection.
 */
export const useCollection = <T extends object>(
  items: readonly T[],
  { emptyState, filtering, sorting, pagination }: UseCollectionOptions<T>,
): UseCollectionResult<T> => {
  const words = useMessages().collection;
  const { contains } = useFilter({ sensitivity: 'base' });
  const collator = new Intl.Collator(useLocale().locale, { numeric: true });
  const [filterText, setFilterText] = useState('');
  const [sort, setSort] = useState(sorting?.defaultSortDescriptor);
  const [page, setPage] = useState(1);

  const search = useCallback(
    (text: string) => {
      setFilterText(text);
      setPage(1);
    },
    [setPage],
  );
  const changeSort = useCallback(
    (next: SortDescriptor) => {
      setSort(next);
      setPage(1);
    },
    [setPage],
  );
  const clearSearch = useCallback(() => search(''), [search]);
  const matched = matchRows(items, filterText, filtering?.fields, contains);
  const sorted = sortRows(
    matched,
    sort,
    sorting?.compare ?? compareByField(collator),
  );
  const shown =
    pagination === undefined
      ? { pageCount: 1, page: 1, rows: sorted }
      : pageRows(sorted, pagination.pageSize, page);
  // A page past the last becomes the last, held as the page asked for (React allows state that
  // follows from a render), so the table stays on it when the rows grow again. No rows at all, as
  // while they are read again, say nothing of the page, so the one asked for is kept for them.
  if (items.length > 0 && shown.page !== page) {
    setPage(shown.page);
  }

  // The button that clears the search leaves with the no-match state, so the focus goes to the
  // page's heading, which stays.
  const clearFromNoMatch = () => {
    clearSearch();
    focusPageHeading();
  };
  const given = filtering?.noMatchState;
  const noMatchState: TableEmptyState =
    typeof given === 'function'
      ? given({ clearSearch: clearFromNoMatch })
      : (given ?? {
          title: words.noMatchTitle,
          description: words.noMatchDescription,
          actions: (
            <Button onPress={clearFromNoMatch}>{words.clearSearchLabel}</Button>
          ),
        });

  return {
    items: shown.rows,
    matchCount: matched.length,
    tableProps: {
      emptyState: items.length === 0 ? emptyState : noMatchState,
      sortDescriptor: sort,
      onSortChange: changeSort,
    },
    filterProps: {
      value: filterText,
      onChange: search,
      countText: words.countText(matched.length),
    },
    paginationProps: {
      page: shown.page,
      pageCount: shown.pageCount,
      onChange: setPage,
    },
    clearSearch,
  };
};
