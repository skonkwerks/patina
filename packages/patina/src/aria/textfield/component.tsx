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
    /**
     * The visible label; a field in a toolbar may carry `aria-label` instead. A read-only field
     * without one shows a value: its faint edge alone does not mark where an empty box stands.
     */
    label?: string;
    /** The error to show under the field; also marks the field invalid. */
    errorMessage?: string;
    /** An example value, never a label or an instruction. */
    placeholder?: string;
    /** Layout only: the field's place and width in its parent. */
    className?: string;
  };

/**
 * A labeled single-line text input, under the shared field header, with its error under it.
 * Read-only (`isReadOnly`), its box is shaded, with a faint edge, the arrow pointer and no caret,
 * and its value stays readable (4.5:1), so it reads as a value shown rather than a place to type
 * (`fieldBoxStyles`).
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
  useShownErrorFollowsValue(field, rest.value, validationDependencies);
  return (
    <AriaTextField
      ref={field}
      {...rest}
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
