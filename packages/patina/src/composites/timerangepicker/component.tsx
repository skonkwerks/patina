import { IconCalendarEvent, IconX } from '@tabler/icons-react';
import { useId, useRef, useState } from 'react';
import {
  Button as AriaButton,
  Dialog as AriaDialog,
  DialogTrigger,
  useLocale,
} from 'react-aria-components';

import { IconButton } from '../../aria/iconbutton/index.js';
import { ScrollingPopover } from '../../aria/popover/scrolling.js';
import { selectTriggerStyles } from '../../aria/select/index.js';
import type { TimeZone } from '../../internal/chart/scale.js';
import { useDescriptionId } from '../../internal/descriptionid.js';
import { fieldStyles } from '../../internal/field.js';
import {
  FieldHeader,
  type FieldHeaderProps,
} from '../../internal/fieldheader.js';
import { useMessages } from '../../internal/messages.js';
import { zoneNamed } from './dates.js';
import { absoluteText, relativeText } from './format.js';
import TimeRangePanel from './panel.js';
import { timeRangePickerStyles } from './styles.js';
import type { RelativeTimeOption, TimeRange, TimeRangeKinds } from './types.js';

export type TimeRangePickerProps = (
  | {
      /** The visible label: it names the trigger and the popover. */
      label: string;
      'aria-label'?: undefined;
    }
  | {
      label?: undefined;
      /** The picker's name without a visible label, for one in a filter row. */
      'aria-label': string;
    }
) &
  FieldHeaderProps &
  Readonly<{
    /** The range chosen, or `null` for none. */
    value: TimeRange | null;
    /** Called with the range Apply makes the value, or `null` when Clear leaves none. */
    onChange: (value: TimeRange | null) => void;
    /** The relative ranges offered by name, such as the last 24 hours and the last 7 days. */
    relativeOptions?: readonly RelativeTimeOption[];
    /**
     * The kinds of range offered: `both` (the default), with a choice between them, `relative`
     * alone (the options and a custom range) or `absolute` alone (a start and an end).
     */
    ranges?: TimeRangeKinds;
    /** Whether an absolute range is of dates alone, with no times, written as calendar dates. */
    isDateOnly?: boolean;
    /**
     * The clock an absolute range's times are typed and shown on. It is for the person alone:
     * `onChange` always reports those times in UTC, whichever clock is chosen. `local` is the
     * person's own zone, `UTC` is UTC, and an IANA name such as `America/New_York` is that zone,
     * fixed. Left out, the picker starts on `local`, offers the choice of `UTC`, and keeps the
     * choice until it leaves the page. Give `timeRangeBounds` and a chart's `xAxis` the same zone.
     */
    timeZone?: string;
    /**
     * Called when Apply changes the clock, for an app that holds the choice: it gives it back as
     * `timeZone`, and saves it if the next visit should start on it. With `timeZone` and without
     * this, the clock is fixed.
     */
    onTimeZoneChange?: (timeZone: TimeZone) => void;
    /**
     * The app's own rule for a range, checked on Apply: the reason it cannot be, or nothing. The
     * reason stays above the buttons until the next Apply.
     */
    validate?: (value: TimeRange) => string | null | undefined;
    /**
     * Whether a chosen range can be cleared, by a control in the field that leaves none; `true` by
     * default.
     */
    isClearable?: boolean;
    isDisabled?: boolean;
    /** What the trigger shows with no range chosen; `Messages`' "Choose a time range" by default. */
    placeholder?: string;
    /** The error to show under the trigger; also marks it invalid. */
    errorMessage?: string;
    /** Layout only: the field's place and width in its parent. */
    className?: string;
  }>;

/**
 * A time range for a page's charts and queries, after Cloudscape's `DateRangePicker`: a relative
 * range that ends now (the app's options, such as the last 7 days, or a custom amount and unit), an
 * absolute range between two times (a calendar of two months, and a start and an end to type, each a
 * date and a time), or both, with a
 * choice between them. A trigger shows the range in words; a popover holds the choice until Apply.
 * An absolute range's times are on the person's own clock or UTC's, as they choose, and are saved in
 * UTC either way. Its value is plain data (`TimeRange`); `timeRangeBounds` turns it into the start and end a chart's
 * `xAxis` and the page's query take.
 */
export const TimeRangePicker = ({
  value,
  onChange,
  relativeOptions = [],
  ranges = 'both',
  isDateOnly = false,
  timeZone,
  onTimeZoneChange,
  validate,
  isClearable = true,
  isDisabled = false,
  placeholder,
  label,
  optionalText,
  info,
  description,
  errorMessage,
  'aria-label': ariaLabel,
  className,
}: TimeRangePickerProps) => {
  const { locale } = useLocale();
  const words = useMessages().timeRange;
  const [ownZone, setOwnZone] = useState<TimeZone>('local');
  const zone = timeZone ?? ownZone;
  const hasZoneChoice =
    timeZone === undefined ||
    (onTimeZoneChange !== undefined &&
      (timeZone === 'local' || timeZone === 'UTC'));
  const triggerRef = useRef<HTMLButtonElement>(null);
  const id = useId();
  const [triggerId, labelId, valueId, errorId] = [
    `${id}-trigger`,
    `${id}-label`,
    `${id}-value`,
    `${id}-error`,
  ];
  const hasClear = isClearable && !isDisabled && value !== null;
  const styles = timeRangePickerStyles({ hasClear });
  const parts = fieldStyles({ isDisabled });
  const name = label ?? ariaLabel;
  const hasError = errorMessage !== undefined && errorMessage !== '';
  // The trigger is named by the picker's name, then the range it shows, as a select's is.
  const nameId = label === undefined ? triggerId : labelId;
  const text =
    value === null
      ? undefined
      : value.type === 'relative'
        ? relativeText(value, locale, words.lastText)
        : absoluteText(value, locale, zoneNamed(zone), words.rangeText);
  const { descriptionId, 'aria-describedby': describedBy } = useDescriptionId(
    description,
    hasError ? errorId : undefined,
  );
  return (
    <div
      data-invalid={hasError || undefined}
      className={parts.root({ className: styles.root({ className }) })}
    >
      <FieldHeader
        label={label}
        labelId={labelId}
        optionalText={optionalText}
        info={info}
        description={description}
        descriptionId={descriptionId}
        isDisabled={isDisabled}
      />
      <div className={styles.box()}>
        <DialogTrigger>
          <AriaButton
            ref={triggerRef}
            id={triggerId}
            isDisabled={isDisabled}
            aria-label={ariaLabel}
            aria-labelledby={`${nameId} ${valueId}`}
            aria-describedby={describedBy}
            className={(renderProps) =>
              selectTriggerStyles({
                ...renderProps,
                className: styles.trigger(),
              })
            }
          >
            <IconCalendarEvent aria-hidden className={styles.icon()} />
            <span
              id={valueId}
              className={
                text === undefined ? styles.placeholder() : styles.value()
              }
            >
              {text ?? placeholder ?? words.placeholder}
            </span>
          </AriaButton>
          <ScrollingPopover
            placement='bottom start'
            className={styles.popover()}
            scrollerClassName={styles.scroller()}
          >
            <AriaDialog aria-label={name} className={styles.dialog()}>
              {({ close }) => (
                <TimeRangePanel
                  value={value}
                  options={relativeOptions}
                  kinds={ranges}
                  isDateOnly={isDateOnly}
                  timeZone={zone}
                  hasZoneChoice={hasZoneChoice}
                  locale={locale}
                  validate={validate}
                  words={words}
                  onApply={(range, nextZone) => {
                    if (hasZoneChoice && nextZone !== zone) {
                      const next = nextZone === 'UTC' ? 'UTC' : 'local';
                      setOwnZone(next);
                      onTimeZoneChange?.(next);
                    }
                    onChange(range);
                    close();
                  }}
                  onCancel={close}
                  styles={styles}
                />
              )}
            </AriaDialog>
          </ScrollingPopover>
        </DialogTrigger>
        {hasClear && (
          <IconButton
            variant='ghost'
            size='sm'
            aria-label={words.clearLabel}
            onPress={() => {
              onChange(null);
              // The control goes with the range, so the focus moves to the trigger beside it.
              triggerRef.current?.focus();
            }}
            className={styles.clear()}
          >
            <IconX aria-hidden className={styles.icon()} />
          </IconButton>
        )}
      </div>
      {hasError && (
        <p id={errorId} className={parts.error()}>
          {errorMessage}
        </p>
      )}
    </div>
  );
};
