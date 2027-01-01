import { parseDate } from '@internationalized/date';

import type {
  PropertyFilterOperator,
  PropertyFilterProperty,
  PropertyFilterQuery,
  PropertyFilterToken,
} from './types.js';

/** A query without filters, the initial value of a `PropertyFilter`. */
export const EMPTY_PROPERTY_FILTER_QUERY: PropertyFilterQuery = {
  operation: 'and',
  tokens: [],
};

const TEXT = ['=', '!=', ':', '!:', '^', '!^'] as const;
const ORDERED = ['=', '!=', '<', '<=', '>', '>='] as const;
const OPERATORS: Readonly<
  Record<PropertyFilterProperty['type'], readonly PropertyFilterOperator[]>
> = { text: TEXT, number: ORDERED, date: ORDERED, enum: ['=', '!='] };

/** The operators of a filter on every property. */
const ANY_PROPERTY: readonly PropertyFilterOperator[] = [':', '!:'];

/** The operators of a property, or of every property: the ones given that its type has. */
export const operatorsOf = (
  property: PropertyFilterProperty | undefined,
): readonly PropertyFilterOperator[] => {
  if (property === undefined) {
    return ANY_PROPERTY;
  }
  const known = OPERATORS[property.type];
  return property.operators === undefined
    ? known
    : known.filter((operator) => property.operators?.includes(operator));
};

/** Whether a text is a calendar date, `2026-12-31`. */
export const isIsoDate = (text: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    return false;
  }
  try {
    parseDate(text);
    return true;
  } catch {
    return false;
  }
};

/** Whether a value is one that a filter on the property, or on every property, can hold. */
export const isValueOf = (
  property: PropertyFilterProperty | undefined,
  value: unknown,
): value is PropertyFilterToken['value'] => {
  switch (property?.type) {
    case 'number':
      return typeof value === 'number' && Number.isFinite(value);
    case 'date':
      return typeof value === 'string' && isIsoDate(value);
    case 'enum':
      return (
        Array.isArray(value) &&
        value.length > 0 &&
        value.every((each) =>
          property.options.some((option) => option.value === each),
        )
      );
    default:
      return typeof value === 'string' && value !== '';
  }
};

const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const tokenFrom = (
  given: unknown,
  properties: readonly PropertyFilterProperty[],
): PropertyFilterToken | undefined => {
  if (!isObject(given)) {
    return undefined;
  }
  const { propertyKey, operator: symbol, value } = given;
  const property = properties.find(({ key }) => key === propertyKey);
  const operator = operatorsOf(property).find((each) => each === symbol);
  if (
    (propertyKey !== undefined && property === undefined) ||
    operator === undefined ||
    !isValueOf(property, value)
  ) {
    return undefined;
  }
  return property === undefined
    ? { operator, value }
    : { propertyKey: property.key, operator, value };
};

const parsed = (saved: unknown): unknown => {
  if (typeof saved !== 'string') {
    return saved;
  }
  try {
    const value: unknown = JSON.parse(saved);
    return value;
  } catch {
    return undefined;
  }
};

/**
 * Parses a stored query, such as one from the address of the page, from a JSON string or a parsed
 * value. Filters with an unknown property or operator, or with an invalid value, are omitted.
 * Returns an empty query when the value is missing or is not a query.
 */
export const parsePropertyFilterQuery = (
  saved: unknown,
  properties: readonly PropertyFilterProperty[],
): PropertyFilterQuery => {
  const value = parsed(saved);
  if (!isObject(value) || !Array.isArray(value.tokens)) {
    return EMPTY_PROPERTY_FILTER_QUERY;
  }
  const given: readonly unknown[] = value.tokens;
  return {
    operation: value.operation === 'or' ? 'or' : 'and',
    tokens: given.flatMap((each) => tokenFrom(each, properties) ?? []),
  };
};
