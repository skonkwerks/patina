/**
 * A comparison, in the notation of the query: `=` equals, `!=` does not equal, `:` contains, `!:`
 * does not contain, `^` starts with, `!^` does not start with, and `<`, `<=`, `>` and `>=` for
 * numbers and dates.
 */
export type PropertyFilterOperator =
  '=' | '!=' | ':' | '!:' | '^' | '!^' | '<' | '<=' | '>' | '>=';

/** A value of an `enum` property. */
export type PropertyFilterOption = Readonly<{
  /** The value in the data and in the query. */
  value: string;
  /** The display text. Defaults to `value`. */
  label?: string;
}>;

/** The fields that every `PropertyFilterProperty` has. */
type PropertyBase<K extends string> = Readonly<{
  /** A unique identifier, stored in the query. `useCollection` reads the field with this name. */
  key: K;
  /** The display name, such as "Status". It must be unique. */
  label: string;
  /**
   * The available operators. Defaults to all operators of the type: `=`, `!=`, `:`, `!:`, `^` and
   * `!^` for text, `=`, `!=`, `<`, `<=`, `>` and `>=` for numbers and dates, `=` and `!=` for `enum`.
   */
  operators?: readonly PropertyFilterOperator[];
}>;

/** A property with text or dates as values. */
export type PropertyFilterTextProperty<K extends string = string> =
  PropertyBase<K> &
    Readonly<{
      /** The type of the values. The value of a `date` filter is selected in a `DatePicker`. */
      type: 'text' | 'date';
    }>;

/** A property with numbers as values. */
export type PropertyFilterNumberProperty<K extends string = string> =
  PropertyBase<K> &
    Readonly<{
      /** The type of the values. */
      type: 'number';
      /** Formats a value for display, such as an amount. Defaults to the number in the current locale. */
      formatValue?: (value: number) => string;
    }>;

/** A property with a fixed set of values. */
export type PropertyFilterEnumProperty<K extends string = string> =
  PropertyBase<K> &
    Readonly<{
      /** The type of the values. */
      type: 'enum';
      /** The values that the user can select. */
      options: readonly PropertyFilterOption[];
    }>;

/**
 * A property by which the user can filter. `type` determines the operators and the value field. `K`
 * limits the keys, such as to the fields of the rows: `PropertyFilterProperty<keyof Order>`.
 */
export type PropertyFilterProperty<K extends string = string> =
  | PropertyFilterTextProperty<K>
  | PropertyFilterNumberProperty<K>
  | PropertyFilterEnumProperty<K>;

/** One filter of a query. The object is serializable as JSON. */
export type PropertyFilterToken = Readonly<{
  /** The `key` of the property. Without it, the filter applies to all properties. */
  propertyKey?: string;
  /** The comparison between the property and the value. */
  operator: PropertyFilterOperator;
  /**
   * The value: a string for text, a number for `number`, an ISO 8601 date such as `2026-12-31` for
   * `date`, and an array of option values for `enum`, of which a row must have one.
   */
  value: string | number | readonly string[];
}>;

/** The state of a `PropertyFilter`. The object is serializable as JSON. */
export type PropertyFilterQuery = Readonly<{
  /** Whether a row must match all filters (`and`) or at least one (`or`). */
  operation: 'and' | 'or';
  /** The filters, in the order in which they are displayed. */
  tokens: readonly PropertyFilterToken[];
}>;
