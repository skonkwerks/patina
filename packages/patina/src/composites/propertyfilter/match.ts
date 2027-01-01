import {
  fromDate,
  getLocalTimeZone,
  toCalendarDate,
} from '@internationalized/date';

import { isIsoDate } from './query.js';
import type {
  PropertyFilterOperator,
  PropertyFilterProperty,
  PropertyFilterQuery,
  PropertyFilterToken,
} from './types.js';

/** How two texts compare, as React Aria's `useFilter` decides it. */
export type TextComparison = Readonly<{
  contains: (text: string, part: string) => boolean;
  startsWith: (text: string, part: string) => boolean;
}>;

/** A test of a field's value, and whether the operator is true where the test fails. */
type Test = Readonly<{ isNegated: boolean; operator: string }>;

const testOf = (operator: PropertyFilterOperator): Test =>
  operator.startsWith('!')
    ? { isNegated: true, operator: operator.slice(1) }
    : { isNegated: false, operator };

/** Where `a` stands to `b` under an operator. */
const isOrdered = (
  operator: string,
  a: number | string,
  b: number | string,
) => {
  switch (operator) {
    case '<':
      return a < b;
    case '<=':
      return a <= b;
    case '>':
      return a > b;
    case '>=':
      return a >= b;
    default:
      return a === b;
  }
};

/** The day a field holds, as `2026-12-31`: its own, or the day a moment falls on here. */
const dayOf = (field: unknown): string | undefined => {
  if (typeof field === 'string' && isIsoDate(field)) {
    return field;
  }
  if (
    !(field instanceof Date) &&
    typeof field !== 'string' &&
    typeof field !== 'number'
  ) {
    return undefined;
  }
  const moment = new Date(field);
  return Number.isNaN(moment.getTime())
    ? undefined
    : toCalendarDate(fromDate(moment, getLocalTimeZone())).toString();
};

const isText = (field: unknown): field is string | number | boolean =>
  typeof field === 'string' ||
  typeof field === 'number' ||
  typeof field === 'boolean';

const textMatches = (
  operator: string,
  text: string,
  value: string,
  { contains, startsWith }: TextComparison,
) => {
  if (operator === ':') {
    return contains(text, value);
  }
  return (
    startsWith(text, value) && (operator === '^' || startsWith(value, text))
  );
};

/** Whether one value of a field passes an operator's test. */
const passes = (
  property: PropertyFilterProperty,
  operator: string,
  field: unknown,
  value: PropertyFilterToken['value'],
  comparison: TextComparison,
): boolean => {
  if (property.type === 'number') {
    return (
      typeof field === 'number' &&
      typeof value === 'number' &&
      isOrdered(operator, field, value)
    );
  }
  if (property.type === 'date') {
    const day = dayOf(field);
    return (
      day !== undefined &&
      typeof value === 'string' &&
      isOrdered(operator, day, value)
    );
  }
  if (!isText(field)) {
    return false;
  }
  const text = String(field);
  if (property.type === 'enum') {
    return typeof value === 'object' && value.includes(text);
  }
  return textMatches(operator, text, String(value), comparison);
};

/** A field's values: an array's each, so a row with several tags has every one. */
const valuesOf = (item: object, { key }: PropertyFilterProperty) => {
  const field: unknown = Reflect.get(item, key);
  const values: readonly unknown[] = Array.isArray(field) ? field : [field];
  return values;
};

/** The text of a field that a filter on every property looks in: what the person reads. */
const readText = (property: PropertyFilterProperty, field: unknown): string => {
  const day = property.type === 'date' ? dayOf(field) : undefined;
  if (day !== undefined) {
    return day;
  }
  if (!isText(field)) {
    return '';
  }
  const text = String(field);
  return property.type === 'enum'
    ? (property.options.find(({ value }) => value === text)?.label ?? text)
    : text;
};

const tokenMatches = (
  item: object,
  token: PropertyFilterToken,
  properties: readonly PropertyFilterProperty[],
  comparison: TextComparison,
): boolean => {
  const { isNegated, operator } = testOf(token.operator);
  if (token.propertyKey === undefined) {
    const isFound = properties.some((property) =>
      valuesOf(item, property).some((field) =>
        comparison.contains(readText(property, field), String(token.value)),
      ),
    );
    return isFound !== isNegated;
  }
  const property = properties.find(({ key }) => key === token.propertyKey);
  if (property === undefined) {
    return false;
  }
  const isPassed = valuesOf(item, property).some((field) =>
    passes(property, operator, field, token.value, comparison),
  );
  return isPassed !== isNegated;
};

/**
 * The rows that match a query, in their order: every row for a query without filters. A row
 * without a value matches only the negated operators. A filter on a property that is no longer
 * offered is left out, so it neither hides rows nor, under `or`, shows them all.
 */
export const matchQuery = <T extends object>(
  items: readonly T[],
  { operation, tokens }: PropertyFilterQuery,
  properties: readonly PropertyFilterProperty[],
  comparison: TextComparison,
): T[] => {
  const known = tokens.filter(
    ({ propertyKey }) =>
      propertyKey === undefined ||
      properties.some(({ key }) => key === propertyKey),
  );
  if (known.length === 0) {
    return [...items];
  }
  return items.filter((item) => {
    const matches = (token: PropertyFilterToken) =>
      tokenMatches(item, token, properties, comparison);
    return operation === 'or' ? known.some(matches) : known.every(matches);
  });
};
