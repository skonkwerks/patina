import type { StickyColumns } from '../../aria/table/index.js';

/**
 * The display preferences of a table. Omit a property to omit its control. The object is
 * serializable as JSON.
 */
export type CollectionPreferencesValue = Readonly<{
  /** The number of rows per page, for `pagination.pageSize` of `useCollection`. */
  pageSize?: number;
  /** Whether text wraps in cells, for `allowsWrapping` of `Table`. */
  allowsWrapping?: boolean;
  /** Whether alternating rows are shaded, for `isStriped` of `Table`. */
  isStriped?: boolean;
  /** Whether rows have a reduced height, for `isCompact` of `Table`. */
  isCompact?: boolean;
  /** Whether alternating columns are shaded, for `hasStripedColumns` of `Table`. */
  hasStripedColumns?: boolean;
  /**
   * The columns that remain visible while the table scrolls horizontally, for `stickyColumns` of
   * `Table`. Set `first`, `last` or both, `0` included, to display an option for each. Clearing an
   * option sets its number to `0`, and selecting it sets the number to the stored one, at least `1`.
   */
  stickyColumns?: StickyColumns;
}>;
