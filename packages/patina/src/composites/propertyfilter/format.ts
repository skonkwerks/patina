import { parseDate } from '@internationalized/date';

import { isIsoDate } from './query.js';
import type {
  PropertyFilterOperator,
  PropertyFilterProperty,
  PropertyFilterToken,
} from './types.js';

/** What writes the values: the locale, and the words between an `enum`'s several values. */
export type ValueFormat = Readonly<{
  locale: string;
  /** Joins the labels of several options, such as "Open or Paid". */
  joinText: (labels: readonly string[]) => string;
}>;

/** A number with every decimal it has: a rounded one would say another filter. */
export const EXACT: Intl.NumberFormatOptions = { maximumFractionDigits: 20 };

/** Joins labels as the locale does: "Open or Paid". */
export const joinLabels = (locale: string) => {
  const list = new Intl.ListFormat(locale, { type: 'disjunction' });
  return (labels: readonly string[]) => list.format(labels);
};

/** A date of the query as the locale writes it: a day, which is the same in every time zone. */
const dateText = (value: string, locale: string) =>
  new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeZone: 'UTC',
  }).format(parseDate(value).toDate('UTC'));

/** A filter's value as its chip shows it. */
export const valueText = (
  property: PropertyFilterProperty | undefined,
  value: PropertyFilterToken['value'],
  { locale, joinText }: ValueFormat,
): string => {
  if (typeof value === 'number') {
    return property?.type === 'number' && property.formatValue !== undefined
      ? property.formatValue(value)
      : new Intl.NumberFormat(locale, EXACT).format(value);
  }
  if (typeof value === 'string') {
    // The query is the caller's, so a date may be any text: it is shown as it is.
    return property?.type === 'date' && isIsoDate(value)
      ? dateText(value, locale)
      : value;
  }
  const options = property?.type === 'enum' ? property.options : [];
  return joinText(
    value.map(
      (each) => options.find((option) => option.value === each)?.label ?? each,
    ),
  );
};

/** What stands for an operator between a property's name and a value. */
export const tokenText = (
  property: PropertyFilterProperty | undefined,
  operator: PropertyFilterOperator,
  value: string,
): string => {
  if (property !== undefined) {
    return `${property.label} ${operator} ${value}`;
  }
  return operator === ':' ? value : `${operator} ${value}`;
};
