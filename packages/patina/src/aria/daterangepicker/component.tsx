'use client';

import { IconCalendar } from '@tabler/icons-react';
import { useRef } from 'react';
import {
  Button as AriaButton,
  DateRangePicker as AriaDateRangePicker,
  type DateRangePickerProps as AriaDateRangePickerProps,
  type DateValue,
  Dialog as AriaDialog,
  FieldError,
  Group,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { fieldStyles } from '../../internal/field.js';
import {
  FieldHeader,
  type FieldHeaderProps,
} from '../../internal/fieldheader.js';
import {
  useFollowedValue,
  useShownErrorFollowsValue,
  type ValidationDependenciesProps,
} from '../../internal/shownerror.js';
import { CalendarLayerContext } from '../calendar/context.js';
import { DateInput } from '../datefield/input.js';
import {
  datePickerGroupStyles,
  datePickerStyles,
} from '../datepicker/index.js';
import { iconButtonStyles } from '../iconbutton/index.js';
import { ScrollingPopover } from '../popover/scrolling.js';
import { RangeCalendar } from '../rangecalendar/index.js';

/**
 * The parts of `DateRangePicker`: `DatePicker`'s, and the two dates in the box, start and end, with
 * a short dash drawn between them. The dash is a border, not a character, so the component holds
 * no text of its own and forced colors keep it as a line; it is hidden from assistive technology,
 * which hears each date by its own name.
 */
export const dateRangePickerStyles = tv({
  extend: datePickerStyles,
  slots: {
    inputs:
      'flex min-w-0 flex-1 [scrollbar-width:none] items-center overflow-x-auto',
    start: 'flex items-center ps-3 pe-2 whitespace-nowrap',
    separator: 'border-input-foreground h-0 w-2 shrink-0 border-t',
    end: 'flex flex-1 items-center ps-2 pe-3 whitespace-nowrap',
  },
});

/** The box around the two dates and the calendar button: `DatePicker`'s. */
export const dateRangePickerGroupStyles = tv({ extend: datePickerGroupStyles });

export type DateRangePickerProps<T extends DateValue> = Omit<
  AriaDateRangePickerProps<T>,
  'className' | 'children'
> &
  FieldHeaderProps &
  ValidationDependenciesProps & {
    /** The visible label. Set `aria-label` when there is none. */
    label?: string;
    /** The error displayed under the field. Setting it marks the field as invalid. */
    errorMessage?: string;
    /** Additional class names for layout, such as a width. */
    className?: string;
  };

/**
 * Two date fields for the start and end of a range, with a button that opens a `RangeCalendar`.
 */
export const DateRangePicker = <T extends DateValue>({
  label,
  optionalText,
  info,
  description,
  errorMessage,
  className,
  validationDependencies,
  ...rest
}: DateRangePickerProps<T>) => {
  const field = useRef<HTMLDivElement>(null);
  const { followed, onChange } = useFollowedValue(rest.value, rest.onChange);
  useShownErrorFollowsValue(field, followed, validationDependencies);
  const styles = dateRangePickerStyles();
  return (
    <AriaDateRangePicker
      ref={field}
      {...rest}
      onChange={onChange}
      // An explicit isInvalid makes React Aria skip `validate` and native constraints, so it is set
      // only for a caller's error.
      isInvalid={errorMessage === undefined ? rest.isInvalid : true}
      className={fieldStyles().root({ className })}
    >
      {({ isDisabled, isReadOnly }) => {
        const parts = fieldStyles({ isDisabled });
        return (
          <>
            <FieldHeader
              label={label}
              optionalText={optionalText}
              info={info}
              description={description}
              isDisabled={isDisabled}
            />
            <Group
              className={(renderProps) =>
                dateRangePickerGroupStyles({ ...renderProps, isReadOnly })
              }
            >
              <div className={styles.inputs()}>
                <DateInput slot='start' className={styles.start()} />
                <span aria-hidden className={styles.separator()} />
                <DateInput slot='end' className={styles.end()} />
              </div>
              <AriaButton
                className={(renderProps) =>
                  iconButtonStyles({
                    ...renderProps,
                    // Inside a disabled picker the box is already faded; a second fade would compound.
                    isDisabled: renderProps.isDisabled && !isDisabled,
                    variant: 'ghost',
                    size: 'sm',
                    className: styles.button(),
                  })
                }
              >
                <IconCalendar aria-hidden className={styles.buttonIcon()} />
              </AriaButton>
            </Group>
            <FieldError className={parts.error()}>{errorMessage}</FieldError>
            <ScrollingPopover
              className={styles.popover()}
              scrollerClassName={styles.scroller()}
            >
              {/* React Aria names the dialog from the field's label, through the dialog's context. */}
              <AriaDialog className={styles.dialog()}>
                <CalendarLayerContext value='overlay'>
                  <RangeCalendar />
                </CalendarLayerContext>
              </AriaDialog>
            </ScrollingPopover>
          </>
        );
      }}
    </AriaDateRangePicker>
  );
};
