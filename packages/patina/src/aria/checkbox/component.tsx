'use client';

import {
  CheckboxButton,
  CheckboxField,
  type CheckboxFieldProps,
  FieldError,
  Text,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { CheckMark } from '../../internal/checkmark.js';
import { choiceControlStyles } from '../../internal/field.js';
import { focusRing } from '../../internal/focus.js';

/**
 * A checkbox: the shared choice control, whose mark is the shared checkbox mark (`checkMarkStyles`):
 * a square with a control's edge that fills and shows a check when on, or a dash when
 * indeterminate (`isIndeterminate`, such as a select-all over a partly checked group).
 */
export const checkboxStyles = tv({ extend: choiceControlStyles });

export type CheckboxProps = Omit<
  CheckboxFieldProps,
  'className' | 'children'
> & {
  /** The visible label. */
  children: string;
  /** Help text below the label. */
  description?: string;
  /** The error displayed under the checkbox. Setting it marks the checkbox as invalid. */
  errorMessage?: string;
  /** Additional class names for layout, such as margins. */
  className?: string;
};

/**
 * A field with a label that is either checked or unchecked. For a setting that takes effect
 * immediately, use `Switch`.
 */
export const Checkbox = ({
  children,
  description,
  errorMessage,
  className,
  ...rest
}: CheckboxProps) => (
  <CheckboxField
    {...rest}
    // An explicit isInvalid makes React Aria skip `validate` and `isRequired`, so it is set only
    // for a caller's error.
    isInvalid={errorMessage === undefined ? rest.isInvalid : true}
    className={checkboxStyles().root({ className })}
  >
    {({ isDisabled }) => {
      const styles = checkboxStyles({ isDisabled });
      return (
        <>
          <CheckboxButton className={styles.button()}>
            {({ isFocusVisible, isSelected, isIndeterminate }) => (
              <>
                <CheckMark
                  isSelected={isSelected}
                  isIndeterminate={isIndeterminate}
                  className={styles.mark({
                    className: focusRing({ isFocusVisible }),
                  })}
                />
                <span className={styles.label()}>{children}</span>
              </>
            )}
          </CheckboxButton>
          {description && (
            <Text slot='description' className={styles.description()}>
              {description}
            </Text>
          )}
          <FieldError className={styles.error()}>{errorMessage}</FieldError>
        </>
      );
    }}
  </CheckboxField>
);
