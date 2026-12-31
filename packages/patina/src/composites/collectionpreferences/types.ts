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
}>;
