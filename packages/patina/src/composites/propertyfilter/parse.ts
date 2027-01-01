import type { TextComparison } from './match.js';
import { isIsoDate, operatorsOf } from './query.js';
import type {
  PropertyFilterOperator,
  PropertyFilterProperty,
  PropertyFilterToken,
} from './types.js';

/** How far a typed filter has come: which of its three parts are there, and what follows them. */
export type TypedFilter =
  /** No property yet: the text is looked for in every property. */
  | Readonly<{ step: 'property'; text: string }>
  /** A property, and the start of an operator. */
  | Readonly<{
      step: 'operator';
      property: PropertyFilterProperty;
      text: string;
    }>
  /** A property and an operator, and the start of a value. */
  | Readonly<{
      step: 'value';
      property: PropertyFilterProperty;
      operator: PropertyFilterOperator;
      text: string;
    }>;

const longestFirst = (a: string, b: string) => b.length - a.length;

/** Reads what is typed into the filter, such as `Status = Open`. */
export const parseTyped = (
  typed: string,
  properties: readonly PropertyFilterProperty[],
  { startsWith }: TextComparison,
): TypedFilter => {
  const text = typed.trimStart();
  const property = [...properties]
    .sort((a, b) => longestFirst(a.label, b.label))
    .find(({ label }) => startsWith(text, label));
  if (property === undefined) {
    return { step: 'property', text: text.trimEnd() };
  }
  const afterName = text.slice(property.label.length);
  const rest = afterName.trim();
  const operators = operatorsOf(property);
  const operator = [...operators]
    .sort(longestFirst)
    .find((symbol) => rest.startsWith(symbol));
  // `!` may become `!=`, so it waits for its second character; `<` stands as it is.
  if (operator !== undefined) {
    return {
      step: 'value',
      property,
      operator,
      text: rest.slice(operator.length).trim(),
    };
  }
  const isOperatorStarted = operators.some((symbol) => symbol.startsWith(rest));
  return isOperatorStarted
    ? { step: 'operator', property, text: rest }
    : { step: 'property', text: text.trimEnd() };
};

const isNumber = (text: string) => /^[-+]?(\d+\.?\d*|\.\d+)$/.test(text);

/** A text with the locale's own digits and minus sign as plain ones, and without spaces. */
const plainDigits = (text: string, locale: string) => {
  const format = new Intl.NumberFormat(locale, { useGrouping: false });
  const digits = Array.from({ length: 10 }, (_, digit) => format.format(digit));
  return [...text.replaceAll(/[\s\u061C\u200E\u200F]/g, '')]
    .map((character) => {
      const digit = digits.indexOf(character);
      return digit === -1 ? character : String(digit);
    })
    .join('')
    .replace('\u2212', '-');
};

/**
 * A number as the locale writes it, or as JavaScript does; undefined for any other text. What could
 * be either is the locale's: `1.250` is 1250 in German. A separator of groups counts only where
 * groups are, so `120.5` is not 1205 there.
 */
export const parseNumber = (text: string, locale: string) => {
  const parts = new Intl.NumberFormat(locale).formatToParts(1_234_567.8);
  const partOf = (type: Intl.NumberFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? '';
  const group = partOf('group').trim();
  const plain = plainDigits(text, locale);
  const [whole = '', ...fractions] = plain.split(partOf('decimal'));
  const groups = group === '' ? [whole] : whole.split(group);
  const isGrouped =
    groups.length === 1 ||
    (/^[-+]?\d{1,3}$/.test(groups[0] ?? '') &&
      groups.slice(1, -1).every((each) => /^\d{2,3}$/.test(each)) &&
      /^\d{3}$/.test(groups.at(-1) ?? ''));
  const local = [groups.join(''), ...fractions].join('.');
  const number = isGrouped && isNumber(local) ? local : plain;
  return isNumber(number) ? Number(number) : undefined;
};

/** The value a typed text stands for in a property's filter, or undefined while it stands for none. */
export const parseValue = (
  property: PropertyFilterProperty,
  text: string,
  locale: string,
  { startsWith }: TextComparison,
): PropertyFilterToken['value'] | undefined => {
  if (text === '') {
    return undefined;
  }
  switch (property.type) {
    case 'number':
      return parseNumber(text, locale);
    case 'date':
      return isIsoDate(text) ? text : undefined;
    case 'enum': {
      const option = property.options.find(
        ({ value, label = value }) =>
          (startsWith(label, text) && startsWith(text, label)) ||
          value === text,
      );
      return option === undefined ? undefined : [option.value];
    }
    default:
      return text;
  }
};
