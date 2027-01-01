import { describe, expect, it } from 'vitest';

import { englishMessages } from '../../internal/messages.js';
import { tokenText, valueText } from './format.js';
import { matchQuery } from './match.js';
import { parseNumber, parseTyped } from './parse.js';
import { operatorsOf, parsePropertyFilterQuery } from './query.js';
import { suggestionsFor } from './suggestions.js';
import type {
  PropertyFilterProperty,
  PropertyFilterQuery,
  PropertyFilterToken,
} from './types.js';

const PROPERTIES: readonly PropertyFilterProperty[] = [
  { key: 'customer', label: 'Customer', type: 'text' },
  { key: 'customerCity', label: 'Customer city', type: 'text' },
  {
    key: 'status',
    label: 'Status',
    type: 'enum',
    options: [
      { value: 'open', label: 'Open' },
      { value: 'unpaid', label: 'Unpaid' },
      { value: 'paid', label: 'Paid' },
      { value: 'late', label: 'Overdue' },
    ],
  },
  { key: 'due', label: 'Due', type: 'date' },
  { key: 'total', label: 'Total', type: 'number' },
];
const ROWS = [
  {
    id: 1,
    customer: 'Café Contoso',
    customerCity: 'Oslo',
    status: 'open',
    due: '2026-12-01',
    total: 120,
  },
  {
    id: 2,
    customer: 'Fabrikam',
    customerCity: 'Lyon',
    status: 'paid',
    due: new Date(2026, 11, 15, 23, 30),
    total: 86,
  },
  {
    id: 3,
    customer: 'Contoso',
    customerCity: 'Oslo',
    status: 'late',
    due: null,
    total: undefined,
  },
];
const collator = new Intl.Collator('en', {
  sensitivity: 'base',
  usage: 'search',
});
/** As React Aria's `useFilter` compares, without its hook. */
const comparison = {
  contains: (text: string, part: string) =>
    [...text].some(
      (_, at) => collator.compare(text.slice(at, at + part.length), part) === 0,
    ),
  startsWith: (text: string, part: string) =>
    collator.compare(text.slice(0, part.length), part) === 0,
};
const idsFor = (
  tokens: readonly PropertyFilterToken[],
  operation: PropertyFilterQuery['operation'] = 'and',
) =>
  matchQuery(ROWS, { operation, tokens }, PROPERTIES, comparison).map(
    ({ id }) => id,
  );

describe('matchQuery', () => {
  it.each<[PropertyFilterToken, number[]]>([
    [{ propertyKey: 'customer', operator: '=', value: 'contoso' }, [3]],
    [{ propertyKey: 'customer', operator: '!=', value: 'contoso' }, [1, 2]],
    [{ propertyKey: 'customer', operator: ':', value: 'CONTOSO' }, [1, 3]],
    [{ propertyKey: 'customer', operator: '!:', value: 'contoso' }, [2]],
    [{ propertyKey: 'customer', operator: '^', value: 'cafe' }, [1]],
    [{ propertyKey: 'customer', operator: '!^', value: 'cafe' }, [2, 3]],
    [{ propertyKey: 'total', operator: '>=', value: 120 }, [1]],
    [{ propertyKey: 'total', operator: '<', value: 120 }, [2]],
    [{ propertyKey: 'due', operator: '=', value: '2026-12-15' }, [2]],
    [{ propertyKey: 'due', operator: '<=', value: '2026-12-01' }, [1]],
    [{ propertyKey: 'status', operator: '=', value: ['open', 'late'] }, [1, 3]],
    [{ propertyKey: 'status', operator: '!=', value: ['open', 'late'] }, [2]],
  ])('%j', (token, ids) => {
    expect(idsFor([token])).toEqual(ids);
  });

  it('keeps a row without a value only for a negated operator', () => {
    expect(
      idsFor([{ propertyKey: 'total', operator: '!=', value: 86 }]),
    ).toEqual([1, 3]);
    expect(
      idsFor([{ propertyKey: 'due', operator: '>', value: '2000-01-01' }]),
    ).toEqual([1, 2]);
  });

  it('looks in what the person reads of every property', () => {
    expect(idsFor([{ operator: ':', value: 'overdue' }])).toEqual([3]);
    expect(idsFor([{ operator: '!:', value: 'oslo' }])).toEqual([2]);
    expect(idsFor([{ operator: ':', value: '2026-12-15' }])).toEqual([2]);
  });

  it('joins filters with and, or with or', () => {
    const tokens: PropertyFilterToken[] = [
      { propertyKey: 'customerCity', operator: '=', value: 'Oslo' },
      { propertyKey: 'total', operator: '>', value: 80 },
    ];
    expect(idsFor(tokens)).toEqual([1]);
    expect(idsFor(tokens, 'or')).toEqual([1, 2, 3]);
    expect(idsFor([], 'or')).toEqual([1, 2, 3]);
  });

  it('leaves out a filter on a property that is gone', () => {
    const gone = { propertyKey: 'gone', operator: '=', value: 'x' } as const;
    const paid = {
      propertyKey: 'status',
      operator: '=',
      value: ['paid'],
    } as const;
    expect(idsFor([gone, paid])).toEqual([2]);
    expect(idsFor([gone, paid], 'or')).toEqual([2]);
    expect(idsFor([gone], 'or')).toEqual([1, 2, 3]);
  });

  it('matches one value of a field that holds several', () => {
    const tags: PropertyFilterProperty[] = [
      { key: 'tags', label: 'Tags', type: 'text' },
    ];
    const rows = [{ tags: ['new', 'large'] }, { tags: [] }];
    const match = (operator: '=' | '!=') =>
      matchQuery(
        rows,
        {
          operation: 'and',
          tokens: [{ propertyKey: 'tags', operator, value: 'large' }],
        },
        tags,
        comparison,
      );
    expect(match('=')).toEqual([rows[0]]);
    expect(match('!=')).toEqual([rows[1]]);
  });
});

describe('parseTyped', () => {
  const read = (text: string) => {
    const typed = parseTyped(text, PROPERTIES, comparison);
    return typed.step === 'property'
      ? [typed.text]
      : [
          typed.property.key,
          typed.step === 'value' ? typed.operator : undefined,
          typed.text,
        ];
  };
  it.each([
    ['conto', ['conto']],
    ['Status', ['status', undefined, '']],
    ['status !', ['status', undefined, '!']],
    ['Status = Op', ['status', '=', 'Op']],
    ['Status=open', ['status', '=', 'open']],
    ['Total <= 5', ['total', '<=', '5']],
    ['Total <', ['total', '<', '']],
    ['Customer city : os', ['customerCity', ':', 'os']],
    ['Customer !: os', ['customer', '!:', 'os']],
    ['stätus = x', ['status', '=', 'x']],
    ['Statuses', ['Statuses']],
    ['Total : 5', ['Total : 5']],
  ])('%s', (text, parts) => {
    expect(read(text)).toEqual(parts);
  });
});

describe('parseNumber', () => {
  it.each([
    ['1,250.5', 'en-US', 1250.5],
    ['1.250,5', 'de-DE', 1250.5],
    ['1 250,5', 'fr-FR', 1250.5],
    ['-3', 'en-US', -3],
    ['.5', 'en-US', 0.5],
    ['120.5', 'de-DE', 120.5],
    ['1.250', 'de-DE', 1250],
    ['12,34,567', 'en-IN', 1_234_567],
    ['12,5', 'en-US', undefined],
    ['١٢', 'ar-EG', 12],
    ['−5', 'sv-SE', -5],
    ['12 kg', 'en-US', undefined],
    ['', 'en-US', undefined],
  ])('%s in %s', (text, locale, value) => {
    expect(parseNumber(text, locale)).toBe(value);
  });
});

describe('suggestionsFor', () => {
  const given = {
    locale: 'en-US',
    words: englishMessages.propertyFilter,
    comparison,
  };
  const textsFor = (text: string) => {
    const { typed, groups } = suggestionsFor(text, PROPERTIES, given);
    return [
      typed?.text,
      ...groups.flatMap(({ options }) => options.map((option) => option.text)),
    ];
  };
  const enter = (text: string) => {
    const action = suggestionsFor(text, PROPERTIES, given).entered;
    return action?.type === 'add' ? action.token : action;
  };

  it('suggests every property, then those and the values that hold the text', () => {
    expect(textsFor('')).toEqual([
      undefined,
      'Customer',
      'Customer city',
      'Status',
      'Due',
      'Total',
    ]);
    expect(textsFor('o')).toEqual([
      'Use: “o”',
      'Customer',
      'Customer city',
      'Total',
      'Status = Open',
      'Status = Overdue',
    ]);
  });

  it('suggests the operators of a property, then its values', () => {
    expect(textsFor('Status ')).toEqual([
      'Use: “Status”',
      'Status =',
      'Status !=',
    ]);
    expect(textsFor('Status = ')).toEqual([
      undefined,
      'Status = Open',
      'Status = Unpaid',
      'Status = Paid',
      'Status = Overdue',
      'Choose several values',
    ]);
    expect(textsFor('Total > 5')).toEqual(['Use: “Total > 5”']);
    expect(textsFor('Total > five')).toEqual([undefined]);
    expect(textsFor('Due > ')).toEqual([undefined, 'Choose a date']);
  });

  it('adds on Enter what is typed, or the first value that matches it', () => {
    expect(enter(' ')).toBeUndefined();
    expect(enter('oslo')).toEqual({ operator: ':', value: 'oslo' });
    const status = (value: string) => ({
      propertyKey: 'status',
      operator: '=',
      value: [value],
    });
    expect(enter('Status = op')).toEqual(status('open'));
    // The whole name wins over an earlier one that holds it, and the value itself is a name too.
    expect(enter('Status = paid')).toEqual(status('paid'));
    expect(enter('Status = late')).toEqual(status('late'));
    expect(enter('Status = ')).toBeUndefined();
    expect(enter('Status = none')).toBeUndefined();
    expect(enter('Total > five')).toBeUndefined();
    expect(enter('Due > 2026-02-30')).toBeUndefined();
    expect(enter('Due > 2026-02-28')).toEqual({
      propertyKey: 'due',
      operator: '>',
      value: '2026-02-28',
    });
  });
});

describe('parsePropertyFilterQuery', () => {
  it('reads what JSON kept, without the filters that no longer hold', () => {
    const good = { propertyKey: 'status', operator: '=', value: ['open'] };
    const saved = JSON.stringify({
      operation: 'or',
      tokens: [
        good,
        { operator: ':', value: 'oslo' },
        { propertyKey: 'gone', operator: '=', value: 'x' },
        { propertyKey: 'status', operator: '>', value: ['open'] },
        { propertyKey: 'status', operator: '=', value: ['gone'] },
        { propertyKey: 'total', operator: '=', value: '5' },
        { propertyKey: 'due', operator: '=', value: '2026-13-01' },
        null,
      ],
    });
    expect(parsePropertyFilterQuery(saved, PROPERTIES)).toEqual({
      operation: 'or',
      tokens: [good, { operator: ':', value: 'oslo' }],
    });
  });

  it.each([null, undefined, '', '{', '[]', 5])('reads %j as empty', (saved) => {
    expect(parsePropertyFilterQuery(saved, PROPERTIES)).toEqual({
      operation: 'and',
      tokens: [],
    });
  });
});

describe('the words of a filter', () => {
  const format = {
    locale: 'en-US',
    joinText: (labels: readonly string[]) => labels.join(' or '),
  };
  it('writes each kind of value as the locale does', () => {
    const [, , status, due, total] = PROPERTIES;
    expect(valueText(status, ['open', 'late'], format)).toBe('Open or Overdue');
    expect(valueText(due, '2026-12-31', format)).toBe('Dec 31, 2026');
    expect(valueText(due, 'yesterday', format)).toBe('yesterday');
    expect(valueText(total, 1250, format)).toBe('1,250');
    expect(valueText(total, 0.12345, format)).toBe('0.12345');
    expect(tokenText(undefined, ':', 'oslo')).toBe('oslo');
    expect(tokenText(undefined, '!:', 'oslo')).toBe('!: oslo');
  });
});

describe('operatorsOf', () => {
  it('keeps the operators given that the type has', () => {
    expect(
      operatorsOf({
        key: 'total',
        label: 'Total',
        type: 'number',
        operators: ['^', '>', '='],
      }),
    ).toEqual(['=', '>']);
  });
});
