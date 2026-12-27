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
    /**
     * The visible label; a field in a toolbar may carry `aria-label` instead. A read-only field
     * without one shows a value: its faint edge alone does not mark where an empty box stands.
     */
    label?: string;
    /** The error to show under the field; also marks the field invalid. */
    errorMessage?: string;
    /** Layout only: the field's place and width in its parent. */
    className?: string;
  };

/**
 * A labeled time of day, typed segment by segment as a `DateField` is, in the same box. The locale
 * decides the 12- or 24-hour clock unless `hourCycle` sets it; `granularity` sets the smallest unit
 * shown (`hour`, `minute`, the default, or `second`). The value is an `@internationalized/date`
 * object the field only passes through: a `Time`, or a `CalendarDateTime` or `ZonedDateTime` of
 * which only the time is shown.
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
  useShownErrorFollowsValue(field, rest.value, validationDependencies);
  return (
    <AriaTimeField
      ref={field}
      {...rest}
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
