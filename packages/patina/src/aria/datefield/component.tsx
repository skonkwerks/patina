'use client';

import { useRef } from 'react';
import {
  DateField as AriaDateField,
  type DateFieldProps as AriaDateFieldProps,
  type DateValue,
  FieldError,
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
import { DateInput } from './input.js';

/**
 * The box around the segments: the shared field box, one line tall, as a text field's input is. A
 * value wider than the box (a long date with a time zone) scrolls inside it rather than widening
 * the field. `TimeField` draws the same box.
 */
export const dateFieldInputStyles = tv({
  extend: fieldBoxStyles,
  base: 'flex h-8 cursor-text [scrollbar-width:none] items-center overflow-x-auto px-3 whitespace-nowrap',
});

export type DateFieldProps<T extends DateValue> = Omit<
  AriaDateFieldProps<T>,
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
 * A field for entering a date with the keyboard. The order of day, month and year follows the
 * locale.
 */
export const DateField = <T extends DateValue>({
  label,
  optionalText,
  info,
  description,
  errorMessage,
  className,
  validationDependencies,
  ...rest
}: DateFieldProps<T>) => {
  const field = useRef<HTMLDivElement>(null);
  const { followed, onChange } = useFollowedValue(rest.value, rest.onChange);
  useShownErrorFollowsValue(field, followed, validationDependencies);
  return (
    <AriaDateField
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
            <DateInput
              className={(renderProps) =>
                dateFieldInputStyles({ ...renderProps, isReadOnly })
              }
            />
            <FieldError className={parts.error()}>{errorMessage}</FieldError>
          </>
        );
      }}
    </AriaDateField>
  );
};
