'use client';

import { type ReactNode, type Ref, useRef } from 'react';
import {
  FieldError,
  TextArea as AriaTextArea,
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

/** The text area itself: the shared field box, several lines tall. */
export const textAreaInputStyles = tv({
  extend: fieldBoxStyles,
  base: 'placeholder:text-input-placeholder w-full px-3 py-2',
});

/** The props `TextArea` and `TextDropArea` share. */
export type TextAreaFieldProps = Omit<AriaTextFieldProps, 'className'> &
  FieldHeaderProps &
  ValidationDependenciesProps & {
    /** The visible label, which is also the accessible name. */
    label: string;
    /** A ref to the `textarea` element. */
    inputRef?: Ref<HTMLTextAreaElement>;
    /** Actions at the end of the label row, such as a button that inserts a template. */
    labelActions?: ReactNode;
    /** The error displayed under the field. Setting it marks the field as invalid. */
    errorMessage?: string;
    /** Placeholder text, such as an example value. It does not replace the label. */
    placeholder?: string;
    /** The number of visible lines. Defaults to 6. */
    rows?: number;
    /** Additional class names for layout, such as a width. */
    className?: string;
  };

type TextAreaBaseProps = TextAreaFieldProps & {
  /**
   * Places the input: `TextArea` gives it as it is, `TextDropArea` inside its drop target. Given
   * whether the field can be edited now (neither disabled nor read-only).
   */
  renderInput: (input: ReactNode, canEdit: boolean) => ReactNode;
  /** A message under the input that is not the field's own error, such as a refused drop. */
  inputMessage?: ReactNode;
};

/**
 * The field `TextArea` and `TextDropArea` share, defined once, in React Aria's text field anatomy:
 * the shared field header (with `labelActions` at the end of its label row), the input, and the
 * error under it. Each of the two places the input in one element tree of its own.
 */
export const TextAreaBase = ({
  label,
  optionalText,
  info,
  inputRef,
  labelActions,
  description,
  errorMessage,
  placeholder,
  rows = 6,
  className,
  renderInput,
  inputMessage,
  validationDependencies,
  ...rest
}: TextAreaBaseProps) => {
  const field = useRef<HTMLDivElement>(null);
  const { followed, onChange } = useFollowedValue(rest.value, rest.onChange);
  useShownErrorFollowsValue(field, followed, validationDependencies);
  const canEdit = rest.isDisabled !== true && rest.isReadOnly !== true;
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
            end={labelActions}
            description={description}
            isDisabled={isDisabled}
          />
          {renderInput(
            <AriaTextArea
              ref={inputRef}
              rows={rows}
              placeholder={placeholder}
              className={(renderProps) =>
                textAreaInputStyles({ ...renderProps, isReadOnly })
              }
            />,
            canEdit,
          )}
          {inputMessage}
          <FieldError className={fieldStyles().error()}>
            {errorMessage}
          </FieldError>
        </>
      )}
    </AriaTextField>
  );
};
