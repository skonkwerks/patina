'use client';

import type { Key } from 'react-aria-components';

import { ListBoxItem } from '../../aria/listbox/index.js';
import { NumberField } from '../../aria/numberfield/index.js';
import { Radio, RadioGroup } from '../../aria/radiogroup/index.js';
import { Select } from '../../aria/select/index.js';
import type { Messages } from '../../internal/messages.js';
import { relativeText, unitText } from './format.js';
import Pane from './pane.js';
import type { PendingRange } from './pending.js';
import type { timeRangePickerStyles } from './styles.js';
import type { RelativeTimeOption, TimeUnit } from './types.js';

const TIME_UNITS: readonly TimeUnit[] = [
  'second',
  'minute',
  'hour',
  'day',
  'week',
  'month',
  'year',
];

/** Words the units in the plural while the amount is empty. */
const PLURAL_AMOUNT = 2;

/** The unit a list key names, if it names one. */
const unitOf = (key: Key | null) => TIME_UNITS.find((unit) => unit === key);

type RelativeRangesProps = Readonly<{
  pending: PendingRange;
  options: readonly RelativeTimeOption[];
  /** The custom range's key, which none of the options has. */
  customKey: string;
  locale: string;
  words: Messages['timeRange'];
  onChange: (pending: PendingRange) => void;
  styles: ReturnType<typeof timeRangePickerStyles>;
}>;

/**
 * The relative ranges: the app's options by name ("Last 7 days"), then a custom range, whose amount
 * and unit stand under the choices while it is chosen. A unit is named as the amount makes it.
 */
const C = ({
  pending,
  options,
  customKey,
  locale,
  words,
  onChange,
  styles,
}: RelativeRangesProps) => {
  const units = TIME_UNITS.map((unit) => ({
    id: unit,
    text: unitText(unit, pending.amount ?? PLURAL_AMOUNT, locale),
  }));
  return (
    <Pane styles={styles}>
      <RadioGroup
        label={words.relativeOptionsLabel}
        value={pending.key}
        onChange={(key) => onChange({ ...pending, key })}
      >
        {options.map((option) => (
          <Radio key={option.key} value={option.key}>
            {relativeText(option, locale, words.lastText)}
          </Radio>
        ))}
        <Radio value={customKey} description={words.customDescription}>
          {words.customLabel}
        </Radio>
      </RadioGroup>
      {pending.key === customKey && (
        <div className={styles.custom()}>
          <NumberField
            label={words.durationLabel}
            minValue={1}
            step={1}
            validate={(amount) =>
              // The field makes any number typed a whole one of 1 or more.
              Number.isNaN(amount) ? words.amountErrorText : null
            }
            value={pending.amount ?? Number.NaN}
            onChange={(amount) =>
              onChange({
                ...pending,
                amount: Number.isNaN(amount) ? null : amount,
              })
            }
            className={styles.duration()}
          />
          <Select
            label={words.unitLabel}
            items={units}
            value={pending.unit}
            onChange={(key) => {
              const unit = unitOf(key);
              if (unit !== undefined) {
                onChange({ ...pending, unit });
              }
            }}
            className={styles.unit()}
          >
            {(unit) => (
              <ListBoxItem id={unit.id} textValue={unit.text}>
                {unit.text}
              </ListBoxItem>
            )}
          </Select>
        </div>
      )}
    </Pane>
  );
};

C.displayName = 'TimeRangePickerRelativeRanges';
export default C;
