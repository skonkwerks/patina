'use client';

import { IconCalendarEvent, IconX } from '@tabler/icons-react';
import { useId, useRef, useState } from 'react';
import { useIsSSR } from 'react-aria';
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
      /** The visible label, which is also the accessible name of the field and its popover. */
      label: string;
      'aria-label'?: undefined;
    }
  | {
      label?: undefined;
      /** The accessible name. Required without a visible `label`. */
      'aria-label': string;
    }
) &
  FieldHeaderProps &
  Readonly<{
    /** The selected range, or `null`. */
    value: TimeRange | null;
    /** Called when the user applies a range, or with `null` when the range is cleared. */
    onChange: (value: TimeRange | null) => void;
    /** The predefined relative ranges. */
    relativeOptions?: readonly RelativeTimeOption[];
    /** The types of range that the user can select. Defaults to `both`. */
    ranges?: TimeRangeKinds;
    /** Whether absolute ranges consist of dates without times. Defaults to `false`. */
    isDateOnly?: boolean;
    /**
     * The time zone in which absolute times are entered and displayed: `local`, `UTC` or an IANA
     * name such as `America/New_York`. It does not affect the value, which is always in UTC. When
     * omitted, the picker starts in local time and the user can switch to UTC.
     */
    timeZone?: string;
    /**
     * Called when the user applies a different time zone. Provide it with `timeZone` to control the
     * selection; `timeZone` without it is fixed.
     */
    onTimeZoneChange?: (timeZone: TimeZone) => void;
    /**
     * Validates a range when it is applied. Return an error message to reject the range, or `null`
     * to accept it.
     */
    validate?: (value: TimeRange) => string | null | undefined;
    /** Whether the range can be cleared. Defaults to `true`. */
    isClearable?: boolean;
    /** Whether the field is disabled. Defaults to `false`. */
    isDisabled?: boolean;
    /** Text displayed without a value. Defaults to the `timeRange.placeholder` message. */
    placeholder?: string;
    /** An error message displayed below the field, which is then marked as invalid. */
    errorMessage?: string;
    /** Additional class names for layout, such as a width. */
    className?: string;
  }>;

/**
 * Selects a time range for charts and queries: a relative range that ends now, such as the last 7
 * days, or an absolute range between two dates and times. The selection takes effect when it is
 * applied. The value is serializable; convert it to a start and end time with `timeRangeBounds`.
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
  // The server cannot know the person's zone, so it writes their local times in UTC, and says so.
  const isServer = useIsSSR();
  const shownZone = isServer && zone === 'local' ? 'UTC' : zone;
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
        : absoluteText(value, locale, zoneNamed(shownZone), words.rangeText);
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
