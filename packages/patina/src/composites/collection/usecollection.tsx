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
import { matchQuery } from '../propertyfilter/match.js';
import { EMPTY_PROPERTY_FILTER_QUERY } from '../propertyfilter/query.js';
import type {
  PropertyFilterProperty,
  PropertyFilterQuery,
} from '../propertyfilter/types.js';
import { useExpansion } from './expansion.js';
import {
  compareByField,
  flattenNodes,
  matchNodes,
  matchRows,
  nestRows,
  noChildren,
  pageRows,
  parentRows,
  sortRows,
  type UseCollectionNode,
} from './rows.js';

/** The search of `useCollection`. */
export type UseCollectionFiltering<T extends object> = {
  /** The fields to search. Defaults to all fields with a string or number value. */
  fields?: readonly (keyof T)[];
  /**
   * The empty state displayed when no row matches the search or the property filter. A function
   * receives `clearSearch` for a custom button; it also moves focus to the page heading, because the
   * button is removed when rows are displayed again. Defaults to the `collection` messages with a
   * button that clears both.
   */
  noMatchState?:
    | TableEmptyState
    | ((actions: UseCollectionNoMatchActions) => TableEmptyState);
};

/** The actions passed to a `noMatchState` function. */
export type UseCollectionNoMatchActions = {
  /** Clears the search and the property filter, and moves focus to the page heading. */
  clearSearch: () => void;
};

/** The property filter of `useCollection`. */
export type UseCollectionPropertyFiltering<T extends object> = {
  /**
   * The properties by which the user can filter. The `key` of each is the name of a field of the
   * rows. A field of a `date` property is an ISO 8601 date, a `Date` or a timestamp, compared by its
   * day in the local time zone. A field can be an array, of which one value must match.
   */
  properties: readonly PropertyFilterProperty<keyof T & string>[];
  /** The initial filters. Defaults to none. */
  defaultQuery?: PropertyFilterQuery;
  /** The current filters, to control them, for example from the address of the page. */
  query?: PropertyFilterQuery;
  /** Called when the filters change. */
  onQueryChange?: (query: PropertyFilterQuery) => void;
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

/** The nested rows of `useCollection`. */
export type UseCollectionNesting<T extends object> = {
  /**
   * Returns the rows under a row, or `null` or `undefined` where there are none or they are not
   * loaded.
   */
  getChildren: (item: T) => readonly T[] | null | undefined;
  /** Returns the key of a row, which is the `id` of its `Row`. */
  getKey: (item: T) => Key;
  /** The keys of the rows that are expanded initially. Defaults to none. */
  defaultExpandedKeys?: Iterable<Key>;
  /**
   * Called with the keys of the expanded rows when the user expands or collapses a row, for example
   * to load the rows under it. During a search, they include the rows that the search expanded.
   */
  onExpandedChange?: (keys: Set<Key>) => void;
};

/** The options of `useCollection`. */
export type UseCollectionOptions<T extends object> = {
  /** The empty state displayed when `items` is empty. */
  emptyState: TableEmptyState;
  /** Configures the search. */
  filtering?: UseCollectionFiltering<T>;
  /** Enables filtering by properties. */
  propertyFiltering?: UseCollectionPropertyFiltering<T>;
  /** Configures the sorting. */
  sorting?: UseCollectionSorting<T>;
  /** Enables pagination. Without it, all rows are on one page. */
  pagination?: UseCollectionPagination;
  /**
   * Configures nested rows, for a `Table` with `treeColumn`. Each level is sorted by itself, a row
   * is displayed when it or a row under it matches, and only the top-level rows count towards the
   * page size. A search or a property filter expands the rows that contain matches until it is
   * cleared. Render `nodes` in place of `items`.
   */
  nesting?: UseCollectionNesting<T>;
};

/** The value returned by `useCollection`. */
export type UseCollectionResult<T extends object> = {
  /** The rows of the current page, filtered and sorted. With `nesting`, only the top-level rows. */
  items: T[];
  /** The rows of the current page, each with the rows under it, for a table with `nesting`. */
  nodes: readonly UseCollectionNode<T>[];
  /**
   * The number of rows that match the search and the property filter, on all pages. With `nesting`,
   * it includes the rows under other rows, and not a row displayed only for a row under it.
   */
  matchCount: number;
  /** The properties for `Table`. */
  tableProps: UseCollectionTableProps;
  /** The properties for `TextFilter`. Add a `label`. */
  filterProps: UseCollectionFilterProps;
  /** The properties for `PropertyFilter`. Add a `label`. */
  propertyFilterProps: UseCollectionPropertyFilterProps;
  /** The properties for `Pagination`. Add an `aria-label`. */
  paginationProps: UseCollectionPaginationProps;
  /** Clears the search and the property filter, and returns to the first page. Focus does not move. */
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
  /** The keys of the expanded rows, with `nesting`. */
  expandedKeys?: ReadonlySet<Key>;
  /** Changes the expanded rows, with `nesting`. */
  onExpandedChange?: (keys: Set<Key>) => void;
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

/** The properties that `useCollection` returns for `PropertyFilter`. */
export type UseCollectionPropertyFilterProps = {
  /** The properties from the options. */
  properties: readonly PropertyFilterProperty[];
  /** The current filters. */
  query: PropertyFilterQuery;
  /** Changes the filters and returns to the first page. */
  onChange: (query: PropertyFilterQuery) => void;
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

const NO_PROPERTIES: readonly PropertyFilterProperty[] = [];

/**
 * Filters, sorts and paginates rows in the browser, for a table whose data is loaded in full.
 * Spread the returned properties on `Table`, `TextFilter` or `PropertyFilter`, and `Pagination`. The
 * search ignores case and accents. A new search, filter or sort returns to the first page. The page is kept when `items`
 * changes, including while it is empty. To start again with other data, set a `key` on the calling
 * component. The returned functions are the same on every render, except that those of the property
 * filter change with `onQueryChange`, `clearSearch` also when the filters are added or cleared, and
 * `onExpandedChange` on every render.
 * The hook does not manage selection.
 */
export const useCollection = <T extends object>(
  items: readonly T[],
  {
    emptyState,
    filtering,
    propertyFiltering,
    sorting,
    pagination,
    nesting,
  }: UseCollectionOptions<T>,
): UseCollectionResult<T> => {
  const words = useMessages().collection;
  const comparison = useFilter({ sensitivity: 'base' });
  const collator = new Intl.Collator(useLocale().locale, { numeric: true });
  const [filterText, setFilterText] = useState('');
  const [ownQuery, setOwnQuery] = useState(
    propertyFiltering?.defaultQuery ?? EMPTY_PROPERTY_FILTER_QUERY,
  );
  const query = propertyFiltering?.query ?? ownQuery;
  const properties = propertyFiltering?.properties ?? NO_PROPERTIES;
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
  const onQueryChange = propertyFiltering?.onQueryChange;
  const changeQuery = useCallback(
    (next: PropertyFilterQuery) => {
      setOwnQuery(next);
      setPage(1);
      onQueryChange?.(next);
    },
    [onQueryChange, setPage],
  );
  const hasFilters = query.tokens.length > 0;
  const clearSearch = useCallback(() => {
    search('');
    if (hasFilters) {
      changeQuery(EMPTY_PROPERTY_FILTER_QUERY);
    }
  }, [search, changeQuery, hasFilters]);
  const nodes = nestRows(items, nesting?.getChildren ?? noChildren);
  const matched = matchRows(
    matchQuery(flattenNodes(nodes), query, properties, comparison),
    filterText,
    filtering?.fields,
    comparison.contains,
  );
  const matches = new Set(matched);
  const compare = sorting?.compare ?? compareByField(collator);
  const sorted = matchNodes(
    nodes,
    (item) => matches.has(item),
    (level) =>
      sortRows(level, sort, (first, second, column) =>
        compare(first.item, second.item, column),
      ),
  );
  const isSearching = filterText !== '' || hasFilters;
  const expansion = useExpansion({
    defaultExpandedKeys: nesting?.defaultExpandedKeys,
    onExpandedChange: nesting?.onExpandedChange,
    search: isSearching ? JSON.stringify([filterText, query]) : null,
    // Once the rows that do not match are gone, those that still have rows under them contain a match.
    matchParents: () =>
      nesting === undefined ? [] : parentRows(sorted).map(nesting.getKey),
  });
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
          description: hasFilters
            ? words.noFilterMatchDescription
            : words.noMatchDescription,
          actions: (
            <Button onPress={clearFromNoMatch}>
              {hasFilters ? words.clearFiltersLabel : words.clearSearchLabel}
            </Button>
          ),
        });

  return {
    items: shown.rows.map(({ item }) => item),
    nodes: shown.rows,
    matchCount: matched.length,
    tableProps: {
      emptyState: items.length === 0 ? emptyState : noMatchState,
      sortDescriptor: sort,
      onSortChange: changeSort,
      // Left out without nested rows, so that they do not replace the caller's own.
      ...(nesting === undefined ? {} : expansion),
    },
    filterProps: {
      value: filterText,
      onChange: search,
      countText: words.countText(matched.length),
    },
    propertyFilterProps: {
      properties,
      query,
      onChange: changeQuery,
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
