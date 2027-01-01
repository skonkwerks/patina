'use client';

import { parseDate } from '@internationalized/date';
import { useState } from 'react';
import { useLocale } from 'react-aria-components';

import { Button } from '../../aria/button/index.js';
import { DatePicker } from '../../aria/datepicker/index.js';
import { ListBoxItem } from '../../aria/listbox/index.js';
import { NumberField } from '../../aria/numberfield/index.js';
import { Select } from '../../aria/select/index.js';
import { TextField } from '../../aria/textfield/index.js';
import { useMessages } from '../../internal/messages.js';
import { MultiSelect } from '../multiselect/index.js';
import { EXACT, joinLabels, valueText } from './format.js';
import { isIsoDate, isValueOf, operatorsOf } from './query.js';
import { propertyFilterStyles } from './styles.js';
import { type FilterDraft, operatorText } from './suggestions.js';
import type { PropertyFilterProperty, PropertyFilterToken } from './types.js';

type ValueFieldProps = Readonly<{
  property: PropertyFilterProperty | undefined;
  value: FilterDraft['value'];
  onChange: (value: FilterDraft['value']) => void;
}>;

/** The value's field, of the kind its property's values are. */
const ValueField = ({ property, value, onChange }: ValueFieldProps) => {
  const words = useMessages().propertyFilter;
  const { locale } = useLocale();
  if (property?.type === 'number') {
    return (
      <NumberField
        label={words.valueLabel}
        formatOptions={EXACT}
        value={typeof value === 'number' ? value : Number.NaN}
        onChange={(next) => onChange(Number.isNaN(next) ? undefined : next)}
      />
    );
  }
  if (property?.type === 'date') {
    return (
      <DatePicker
        label={words.valueLabel}
        value={
          typeof value === 'string' && isIsoDate(value)
            ? parseDate(value)
            : null
        }
        onChange={(next) => onChange(next?.toString())}
      />
    );
  }
  if (property?.type === 'enum') {
    const chosen = typeof value === 'object' ? value : [];
    return (
      <MultiSelect
        label={words.valueLabel}
        summary={
          chosen.length === 0
            ? words.noValueText
            : valueText(property, chosen, {
                locale,
                joinText: joinLabels(locale),
              })
        }
        searchLabel={words.searchValuesLabel}
        noMatchesLabel={words.noMatchText}
        clearLabel={words.clearValuesLabel}
        clearDisabledReason={words.noValueText}
        options={property.options.map((option) => ({
          id: option.value,
          label: option.label ?? option.value,
        }))}
        selectedKeys={new Set(chosen)}
        onSelectionChange={(keys) =>
          // In the order of the options, so the same choice is always the same filter.
          onChange(
            property.options
              .map((option) => option.value)
              .filter((each) => keys === 'all' || keys.has(each)),
          )
        }
      />
    );
  }
  return (
    <TextField
      label={words.valueLabel}
      value={typeof value === 'string' ? value : ''}
      onChange={onChange}
    />
  );
};

/** The key of the option for a filter on every property; a property's is its place. */
const ALL = 'all';

/** The form that makes or changes one filter: its property, its operator and its value. */
export const FilterEditor = ({
  initial,
  properties,
  onApply,
  onCancel,
}: Readonly<{
  initial: FilterDraft;
  properties: readonly PropertyFilterProperty[];
  onApply: (token: PropertyFilterToken) => void;
  onCancel: () => void;
}>) => {
  const words = useMessages().propertyFilter;
  const [draft, setDraft] = useState(initial);
  const { propertyKey, value } = draft;
  const property = properties.find(({ key }) => key === propertyKey);
  const operators = operatorsOf(property);
  const [first = ':'] = operators;
  // The query is the caller's: its operator may be one that the property no longer has.
  const operator = operators.includes(draft.operator) ? draft.operator : first;
  const styles = propertyFilterStyles();
  const isReady = isValueOf(property, value);
  const propertyItems = [
    { id: ALL, label: words.allPropertiesLabel, property: undefined },
    ...properties.map((each, index) => ({
      id: String(index),
      label: each.label,
      property: each,
    })),
  ];
  const changeProperty = (next: PropertyFilterProperty | undefined) => {
    // A value of another kind means nothing here; an operator that both have is kept.
    setDraft({
      ...(next === undefined ? {} : { propertyKey: next.key }),
      operator,
      value: undefined,
    });
  };
  return (
    <form
      className={styles.form()}
      onSubmit={(event) => {
        event.preventDefault();
        // A popover's events reach the forms around it in React.
        event.stopPropagation();
        if (isReady) {
          onApply(
            property === undefined
              ? { operator, value }
              : { propertyKey: property.key, operator, value },
          );
        }
      }}
    >
      <Select
        label={words.propertyLabel}
        items={propertyItems}
        value={
          propertyItems.find((item) => item.property === property)?.id ?? ALL
        }
        onChange={(key) =>
          changeProperty(propertyItems.find(({ id }) => id === key)?.property)
        }
      >
        {({ label }) => <ListBoxItem>{label}</ListBoxItem>}
      </Select>
      <Select
        label={words.operatorLabel}
        items={operators.map((id) => ({
          id,
          label: operatorText(id, property, words),
        }))}
        value={operator}
        onChange={(key) => {
          const next = operators.find((each) => each === key);
          if (next !== undefined) {
            setDraft({ ...draft, operator: next });
          }
        }}
      >
        {({ label }) => <ListBoxItem>{label}</ListBoxItem>}
      </Select>
      <ValueField
        // A field of another property starts afresh.
        key={property?.key ?? ''}
        property={property}
        value={value}
        onChange={(next) => setDraft({ ...draft, value: next })}
      />
      <div className={styles.actions()}>
        <Button onPress={onCancel}>{words.cancelLabel}</Button>
        <Button
          type='submit'
          variant='solid'
          tone='primary'
          disabledReason={isReady ? undefined : words.noValueReason}
        >
          {words.applyLabel}
        </Button>
      </div>
    </form>
  );
};
FilterEditor.displayName = 'FilterEditor';
