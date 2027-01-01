import type { Messages } from '../../internal/messages.js';
import { tokenText } from './format.js';
import type { TextComparison } from './match.js';
import { parseTyped, parseValue } from './parse.js';
import { operatorsOf } from './query.js';
import type {
  PropertyFilterOperator,
  PropertyFilterProperty,
  PropertyFilterToken,
} from './types.js';

/** A filter being made, whose value may be missing. */
export type FilterDraft = Omit<PropertyFilterToken, 'value'> &
  Readonly<{ value: PropertyFilterToken['value'] | undefined }>;

/** What choosing a suggestion does. */
export type SuggestionAction =
  /** Goes on to the next part, with this text typed. */
  | Readonly<{ type: 'type'; text: string }>
  | Readonly<{ type: 'add'; token: PropertyFilterToken }>
  /** Opens the editor, for a value that is not typed. */
  | Readonly<{ type: 'edit'; draft: FilterDraft }>;

export type Suggestion = Readonly<{
  id: string;
  text: string;
  /** What an operator's symbol means. */
  description?: string;
  action: SuggestionAction;
}>;

type SuggestionGroup = Readonly<{
  id: string;
  title: string;
  options: readonly Suggestion[];
}>;

export type Suggestions = Readonly<{
  /** The filter that the typed text stands for as it is. */
  typed: Suggestion | undefined;
  /** What Enter does while no suggestion is focused. */
  entered: SuggestionAction | undefined;
  groups: readonly SuggestionGroup[];
  /** Said while there is nothing to choose. */
  emptyText: string;
}>;

type Words = Messages['propertyFilter'];

/** What an operator means, which for a date is said as of a date. */
export const operatorText = (
  operator: PropertyFilterOperator,
  property: PropertyFilterProperty | undefined,
  words: Words,
): string => {
  const isDate = property?.type === 'date';
  const texts: Readonly<Record<PropertyFilterOperator, string>> = {
    '=': words.equalsText,
    '!=': words.notEqualsText,
    ':': words.containsText,
    '!:': words.notContainsText,
    '^': words.startsWithText,
    '!^': words.notStartsWithText,
    '<': isDate ? words.beforeText : words.lessText,
    '<=': isDate ? words.onOrBeforeText : words.lessOrEqualText,
    '>': isDate ? words.afterText : words.greaterText,
    '>=': isDate ? words.onOrAfterText : words.greaterOrEqualText,
  };
  return texts[operator];
};

/** More values than this are chosen together in the editor. */
const FEW = 2;

const addOf = (
  property: PropertyFilterProperty | undefined,
  operator: PropertyFilterOperator,
  value: PropertyFilterToken['value'],
): SuggestionAction => ({
  type: 'add',
  token:
    property === undefined
      ? { operator, value }
      : { propertyKey: property.key, operator, value },
});

/** The values of a property with a list of them whose name holds a text, each as its filter. */
const valueSuggestions = (
  property: PropertyFilterProperty,
  operator: PropertyFilterOperator,
  isWanted: (label: string) => boolean,
): readonly Suggestion[] =>
  property.type === 'enum'
    ? property.options
        .filter(({ value, label = value }) => isWanted(label))
        .map(({ value, label = value }) => ({
          id: `value:${property.key}:${value}`,
          text: tokenText(property, operator, label),
          action: addOf(property, operator, [value]),
        }))
    : [];

const isAdding = ({ action }: Suggestion) => action.type === 'add';

/** What may follow the text typed so far: a property, then an operator, then a value. */
export const suggestionsFor = (
  typed: string,
  properties: readonly PropertyFilterProperty[],
  {
    locale,
    words,
    comparison,
  }: Readonly<{ locale: string; words: Words; comparison: TextComparison }>,
): Suggestions => {
  const { contains } = comparison;
  const filter = parseTyped(typed, properties, comparison);
  const typedAs = (action: SuggestionAction): Suggestion => ({
    id: 'typed',
    text: words.typedText(typed.trim()),
    action,
  });

  if (filter.step === 'property') {
    const { text } = filter;
    const isWanted = (label: string) => contains(label, text);
    const named = properties
      .filter(({ label }) => isWanted(label))
      .map((property): Suggestion => ({
        id: `property:${property.key}`,
        text: property.label,
        action: { type: 'type', text: `${property.label} ` },
      }));
    // A value is found by its own name, before its property's is typed.
    const values =
      text === ''
        ? []
        : properties.flatMap((property) => {
            const [operator] = operatorsOf(property);
            return operator === undefined
              ? []
              : valueSuggestions(property, operator, isWanted);
          });
    const added = text === '' ? undefined : addOf(undefined, ':', text);
    return {
      typed: added && typedAs(added),
      entered: added,
      groups: [
        { id: 'properties', title: words.propertiesLabel, options: named },
        { id: 'values', title: words.valuesLabel, options: values },
      ].filter(({ options }) => options.length > 0),
      emptyText: '',
    };
  }

  const { property, text } = filter;
  if (filter.step === 'operator') {
    const added = addOf(undefined, ':', typed.trim());
    return {
      typed: typedAs(added),
      entered: added,
      groups: [
        {
          id: 'operators',
          title: words.operatorsLabel,
          options: operatorsOf(property)
            .filter((operator) => operator.startsWith(text))
            .map((operator) => ({
              id: `operator:${operator}`,
              text: `${property.label} ${operator}`,
              description: operatorText(operator, property, words),
              action:
                property.type === 'date'
                  ? {
                      type: 'edit',
                      draft: {
                        propertyKey: property.key,
                        operator,
                        value: undefined,
                      },
                    }
                  : { type: 'type', text: `${property.label} ${operator} ` },
            })),
        },
      ],
      emptyText: '',
    };
  }

  const { operator } = filter;
  const value = parseValue(property, text, locale, comparison);
  const draft = { propertyKey: property.key, operator, value };
  const options = [
    ...valueSuggestions(property, operator, (label) => contains(label, text)),
  ];
  if (property.type === 'date') {
    options.push({
      id: 'edit',
      text: words.chooseDateLabel,
      action: { type: 'edit', draft },
    });
  } else if (property.type === 'enum' && property.options.length > FEW) {
    options.push({
      id: 'edit',
      text: words.chooseValuesLabel,
      action: { type: 'edit', draft },
    });
  }
  const added =
    value === undefined ? undefined : addOf(property, operator, value);
  // Part of a value's name stands for the first that has it, once there is a part.
  const first = text === '' ? undefined : options.find(isAdding)?.action;
  return {
    // A value from a list is among the options already.
    typed:
      added === undefined || property.type === 'enum'
        ? undefined
        : typedAs(added),
    entered: added ?? first,
    groups:
      options.length === 0
        ? []
        : [{ id: 'values', title: words.valuesLabel, options }],
    emptyText:
      property.type === 'number' ? words.numberText : words.noMatchText,
  };
};
