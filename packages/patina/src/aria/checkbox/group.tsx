'use client';

import type { ReactNode } from 'react';
import {
  CheckboxGroup as AriaCheckboxGroup,
  type CheckboxGroupProps as AriaCheckboxGroupProps,
  FieldError,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { fieldStyles } from '../../internal/field.js';
import {
  FieldHeader,
  type FieldHeaderProps,
} from '../../internal/fieldheader.js';

/** The group's own spacing between its checkboxes; its header and error are the shared parts. */
export const checkboxGroupStyles = tv({ base: 'gap-2' });

export type CheckboxGroupProps = Omit<
  AriaCheckboxGroupProps,
  'className' | 'children'
> &
  FieldHeaderProps & {
    /** The visible label. Set `aria-label` when there is none. */
    label?: string;
    /** The error displayed under the field. Setting it marks the field as invalid. */
    errorMessage?: string;
    /** The `Checkbox`es, each with a `value`. */
    children: ReactNode;
    /** Additional class names for layout, such as a width. */
    className?: string;
  };

/**
 * A field for selecting several of a few options.
 */
export const CheckboxGroup = ({
  label,
  optionalText,
  info,
  description,
  errorMessage,
  children,
  className,
  ...rest
}: CheckboxGroupProps) => (
  <AriaCheckboxGroup
    {...rest}
    // An explicit isInvalid makes React Aria skip `validate` and `isRequired`, so it is set only
    // for a caller's error.
    isInvalid={errorMessage === undefined ? rest.isInvalid : true}
    className={fieldStyles().root({
      className: checkboxGroupStyles({ className }),
    })}
  >
    {({ isDisabled }) => (
      <>
        <FieldHeader
          label={label}
          optionalText={optionalText}
          info={info}
          description={description}
          isDisabled={isDisabled}
        />
        {children}
        <FieldError className={fieldStyles().error()}>
          {errorMessage}
        </FieldError>
      </>
    )}
  </AriaCheckboxGroup>
);
