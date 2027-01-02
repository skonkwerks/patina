'use client';

import { IconCalendar } from '@tabler/icons-react';
import { useRef } from 'react';
import {
  Button as AriaButton,
  DatePicker as AriaDatePicker,
  type DatePickerProps as AriaDatePickerProps,
  type DateValue,
  Dialog as AriaDialog,
  FieldError,
  Group,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { fieldBoxStyles, fieldStyles } from '../../internal/field.js';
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
import { Calendar } from '../calendar/index.js';
import { DateInput } from '../datefield/input.js';
import { iconButtonStyles } from '../iconbutton/index.js';
import { ScrollingPopover } from '../popover/scrolling.js';

/**
 * The parts of `DatePicker` inside its box: the segments, the button that opens the calendar, and
 * the popover and its dialog around the calendar. The button is a ghost icon button made 24px, so
 * its focus ring, drawn against its edge, stays inside the box's border; the box drops its own
 * ring meanwhile (`datePickerGroupStyles`), so one ring marks the button.
 */
export const datePickerStyles = tv({
  slots: {
    input:
      'flex min-w-0 flex-1 [scrollbar-width:none] items-center overflow-x-auto px-3 whitespace-nowrap',
    button: 'me-1 size-6 outline-offset-0',
    buttonIcon: 'h-4 w-4',
    popover: 'max-w-[calc(100vw-2rem)]',
    scroller: 'p-3',
    dialog: 'outline-0',
  },
});

/**
 * The box around the segments and the calendar button: the shared field box, one line tall. React
 * Aria's group reports keyboard focus anywhere inside it, so the box draws the shared ring while a
 * segment holds the focus and drops it while the calendar button does, which draws its own.
 */
export const datePickerGroupStyles = tv({
  extend: fieldBoxStyles,
  base: 'flex h-8 cursor-text items-center has-[>button[data-focus-visible]]:outline-0',
});

export type DatePickerProps<T extends DateValue> = Omit<
  AriaDatePickerProps<T>,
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
 * A `DateField` with a button that opens a `Calendar`.
 */
export const DatePicker = <T extends DateValue>({
  label,
  optionalText,
  info,
  description,
  errorMessage,
  className,
  validationDependencies,
  ...rest
}: DatePickerProps<T>) => {
  const field = useRef<HTMLDivElement>(null);
  const { followed, onChange } = useFollowedValue(rest.value, rest.onChange);
  useShownErrorFollowsValue(field, followed, validationDependencies);
  const styles = datePickerStyles();
  return (
    <AriaDatePicker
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
                datePickerGroupStyles({ ...renderProps, isReadOnly })
              }
            >
              <DateInput className={styles.input()} />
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
                  <Calendar />
                </CalendarLayerContext>
              </AriaDialog>
            </ScrollingPopover>
          </>
        );
      }}
    </AriaDatePicker>
  );
};
