'use client';

import { useRef } from 'react';
import {
  FieldError,
  Input,
  TextField as AriaTextField,
  type TextFieldProps as AriaTextFieldProps,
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

/**
 * The input itself: the shared field box, one line tall. A value or a placeholder too long for the
 * box ends in an ellipsis rather than being cut off mid-letter, while the field does not have the
 * focus. While the person edits or selects in it, a browser may clip the text instead, so the
 * caret can move through all of it (Chromium does; Firefox and Safari are unchecked).
 */
export const textFieldInputStyles = tv({
  extend: fieldBoxStyles,
  base: 'placeholder:text-input-placeholder h-8 px-3 text-ellipsis',
});

export type TextFieldProps = Omit<AriaTextFieldProps, 'className'> &
  FieldHeaderProps &
  ValidationDependenciesProps & {
    /** The visible label. Set `aria-label` when there is none. */
    label?: string;
    /** The error displayed under the field. Setting it marks the field as invalid. */
    errorMessage?: string;
    /** Placeholder text, such as an example value. It does not replace the label. */
    placeholder?: string;
    /** Additional class names for layout, such as a width. */
    className?: string;
  };

/**
 * A single-line text field. With `isReadOnly`, the value is displayed on a shaded background.
 */
export const TextField = ({
  label,
  optionalText,
  info,
  description,
  errorMessage,
  placeholder,
  className,
  validationDependencies,
  ...rest
}: TextFieldProps) => {
  const field = useRef<HTMLDivElement>(null);
  const { followed, onChange } = useFollowedValue(rest.value, rest.onChange);
  useShownErrorFollowsValue(field, followed, validationDependencies);
  return (
    <AriaTextField
      ref={field}
      {...rest}
      onChange={onChange}
      // An explicit isInvalid makes React Aria skip `validate` and native constraints, so it is set
      // only for a caller's error.
      isInvalid={errorMessage === undefined ? rest.isInvalid : true}
      className={fieldStyles().root({ className })}
    >
      {({ isDisabled, isReadOnly }) => (
        <>
          <FieldHeader
            label={label}
            optionalText={optionalText}
            info={info}
            description={description}
            isDisabled={isDisabled}
          />
          <Input
            placeholder={placeholder}
            className={(renderProps) =>
              textFieldInputStyles({ ...renderProps, isReadOnly })
            }
          />
          <FieldError className={fieldStyles().error()}>
            {errorMessage}
          </FieldError>
        </>
      )}
    </AriaTextField>
  );
};
