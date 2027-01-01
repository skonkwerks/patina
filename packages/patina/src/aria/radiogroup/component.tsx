'use client';

import type { ReactNode } from 'react';
import {
  FieldError,
  RadioGroup as AriaRadioGroup,
  type RadioGroupProps as AriaRadioGroupProps,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { fieldStyles } from '../../internal/field.js';
import {
  FieldHeader,
  type FieldHeaderProps,
} from '../../internal/fieldheader.js';

/**
 * The group's own spacing and the column its choices stand in; its header and error are the shared
 * field parts.
 */
export const radioGroupStyles = tv({
  slots: {
    root: 'gap-2',
    options: 'flex flex-col gap-2',
  },
});

export type RadioGroupProps = Omit<
  AriaRadioGroupProps,
  'className' | 'children'
> &
  FieldHeaderProps & {
    /** The visible label. Set `aria-label` when there is none. */
    label?: string;
    /** The error displayed under the field. Setting it marks the field as invalid. */
    errorMessage?: string;
    /** The `Radio`s, each with a `value`. */
    children: ReactNode;
    /** Additional class names for layout, such as a width. */
    className?: string;
  };

/**
 * A field for selecting one of a few options that are all visible.
 */
export const RadioGroup = ({
  label,
  optionalText,
  info,
  description,
  errorMessage,
  children,
  className,
  ...rest
}: RadioGroupProps) => {
  const styles = radioGroupStyles();
  return (
    <AriaRadioGroup
      {...rest}
      // An explicit isInvalid makes React Aria skip `validate` and `isRequired`, so it is set only
      // for a caller's error.
      isInvalid={errorMessage === undefined ? rest.isInvalid : true}
      className={fieldStyles().root({
        className: styles.root({ className }),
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
          <div className={styles.options()}>{children}</div>
          <FieldError className={fieldStyles().error()}>
            {errorMessage}
          </FieldError>
        </>
      )}
    </AriaRadioGroup>
  );
};
