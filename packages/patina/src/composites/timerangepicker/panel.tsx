'use client';

import { toCalendarDateTime, toZoned } from '@internationalized/date';
import { useState } from 'react';

import { Button } from '../../aria/button/index.js';
import { Form } from '../../aria/form/index.js';
import { Toggle, ToggleGroup } from '../../aria/togglegroup/index.js';
import type { Messages } from '../../internal/messages.js';
import AbsoluteRange from './absolute.js';
import { zoneNamed } from './dates.js';
import { customKey, pendingFrom, pendingValue } from './pending.js';
import RelativeRanges from './relative.js';
import type { timeRangePickerStyles } from './styles.js';
import type { RelativeTimeOption, TimeRange, TimeRangeKinds } from './types.js';

type TimeRangePanelProps = Readonly<{
  value: TimeRange | null;
  options: readonly RelativeTimeOption[];
  kinds: TimeRangeKinds;
  isDateOnly: boolean;
  /** The zone the picker opens on: an IANA name, or `local`. */
  timeZone: string;
  /** Whether a person chooses between their own zone and UTC. */
  hasZoneChoice: boolean;
  locale: string;
  validate: ((value: TimeRange) => string | null | undefined) | undefined;
  words: Messages['timeRange'];
  onApply: (value: TimeRange, timeZone: string) => void;
  onCancel: () => void;
  styles: ReturnType<typeof timeRangePickerStyles>;
}>;

/** The zone's name in the locale at a time, such as "Eastern Daylight Time" in July. */
const zoneNameOf = (timeZone: string, locale: string, at: Date) =>
  new Intl.DateTimeFormat(locale, { timeZone, timeZoneName: 'long' })
    .formatToParts(at)
    .find((part) => part.type === 'timeZoneName')?.value ?? timeZone;

/**
 * The open picker, a form: the choice of kind, when it offers both, the pane of the kind chosen,
 * and its Cancel and Apply. The range chosen here is pending until Apply, which makes it the value
 * once every field holds and the app's `validate` takes it; the app's reason stays until the next
 * Apply, as a form's message does, or until the other kind is chosen. The zone chosen is pending
 * too, and changing it keeps the instants. It is drawn afresh on every
 * opening, from the value.
 */
const C = ({
  value,
  options,
  kinds,
  isDateOnly,
  timeZone: openedZone,
  hasZoneChoice,
  locale,
  validate,
  words,
  onApply,
  onCancel,
  styles,
}: TimeRangePanelProps) => {
  const [openedAt] = useState(() => new Date());
  const [zone, setZone] = useState(openedZone);
  const timeZone = zoneNamed(zone);
  const [pending, setPending] = useState(() =>
    pendingFrom(value, options, kinds, timeZone),
  );
  const [refusal, setRefusal] = useState<string | undefined>(undefined);
  const apply = () => {
    const range = pendingValue(pending, options, isDateOnly, timeZone);
    if (range === null) {
      return;
    }
    const reason = validate?.(range) ?? '';
    if (reason === '') {
      onApply(range, zone);
    } else {
      setRefusal(reason);
    }
  };
  const { startDate, startTime } = pending;
  return (
    <Form
      className={styles.form({ isAbsolute: pending.kind === 'absolute' })}
      onSubmit={apply}
      errorText={
        refusal === undefined ? undefined : (
          <p role='alert' className={styles.error()}>
            {refusal}
          </p>
        )
      }
      actions={
        <>
          <Button variant='outline' size='sm' onPress={onCancel}>
            {words.cancelLabel}
          </Button>
          <Button type='submit' tone='primary' size='sm'>
            {words.applyLabel}
          </Button>
        </>
      }
    >
      {kinds === 'both' && (
        <ToggleGroup
          aria-label={words.kindLabel}
          size='sm'
          selectedKeys={[pending.kind]}
          onSelectionChange={(keys) => {
            setPending({
              ...pending,
              kind: keys.has('absolute') ? 'absolute' : 'relative',
            });
            setRefusal(undefined);
          }}
        >
          <Toggle id='relative'>{words.relativeLabel}</Toggle>
          <Toggle id='absolute'>{words.absoluteLabel}</Toggle>
        </ToggleGroup>
      )}
      {pending.kind === 'relative' ? (
        <RelativeRanges
          pending={pending}
          options={options}
          customKey={customKey(options)}
          locale={locale}
          words={words}
          onChange={setPending}
          styles={styles}
        />
      ) : (
        <AbsoluteRange
          pending={pending}
          isDateOnly={isDateOnly}
          timeZone={timeZone}
          zoneName={
            isDateOnly
              ? undefined
              : zoneNameOf(
                  timeZone,
                  locale,
                  startDate === null
                    ? openedAt
                    : toZoned(
                        toCalendarDateTime(startDate, startTime ?? undefined),
                        timeZone,
                      ).toDate(),
                )
          }
          zoneChoice={
            hasZoneChoice ? (zone === 'UTC' ? 'UTC' : 'local') : undefined
          }
          onZoneChange={(next, moved) => {
            setPending(moved);
            setZone(next);
          }}
          words={words}
          onChange={setPending}
          styles={styles}
        />
      )}
    </Form>
  );
};

C.displayName = 'TimeRangePickerPanel';
export default C;
