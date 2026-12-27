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
    /** The visible label above the field, which names it. */
    label: string;
    /**
     * React ref to the text area itself, for a caller that moves the focus into it or reads its
     * selection.
     */
    inputRef?: Ref<HTMLTextAreaElement>;
    /** Actions at the end of the label row, such as a link that fills in a template. */
    labelActions?: ReactNode;
    /** The error to show under the field; also marks the field invalid. */
    errorMessage?: string;
    /** An example value, never a label or an instruction. */
    placeholder?: string;
    /** How many lines of text the field shows before it scrolls; 6 when absent. */
    rows?: number;
    /** Layout only: the field's place and width in its parent. */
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
  useShownErrorFollowsValue(field, rest.value, validationDependencies);
  const canEdit = rest.isDisabled !== true && rest.isReadOnly !== true;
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
