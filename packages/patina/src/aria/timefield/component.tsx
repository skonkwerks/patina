'use client';

import { useRef } from 'react';
import {
  FieldError,
  TimeField as AriaTimeField,
  type TimeFieldProps as AriaTimeFieldProps,
  type TimeValue,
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
import { dateFieldInputStyles } from '../datefield/index.js';
import { DateInput } from '../datefield/input.js';

/** The box around the segments: `DateField`'s, which an app may extend for times alone. */
export const timeFieldInputStyles = tv({ extend: dateFieldInputStyles });

export type TimeFieldProps<T extends TimeValue> = Omit<
  AriaTimeFieldProps<T>,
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
 * A field for entering a time of day with the keyboard. The format follows the locale.
 */
export const TimeField = <T extends TimeValue>({
  label,
  optionalText,
  info,
  description,
  errorMessage,
  className,
  validationDependencies,
  ...rest
}: TimeFieldProps<T>) => {
  const field = useRef<HTMLDivElement>(null);
  const { followed, onChange } = useFollowedValue(rest.value, rest.onChange);
  useShownErrorFollowsValue(field, followed, validationDependencies);
  return (
    <AriaTimeField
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
                timeFieldInputStyles({ ...renderProps, isReadOnly })
              }
            />
            <FieldError className={parts.error()}>{errorMessage}</FieldError>
          </>
        );
      }}
    </AriaTimeField>
  );
};
