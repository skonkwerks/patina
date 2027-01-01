'use client';

import { useRef } from 'react';
import {
  ColorField as AriaColorField,
  ColorFieldContext,
  type ColorFieldProps as AriaColorFieldProps,
  FieldError,
  Input,
  useSlottedContext,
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
import { textFieldInputStyles } from '../textfield/index.js';

/** The input: `TextField`'s look, one line of the shared field box, extended here for the color field alone. */
export const colorFieldInputStyles = tv({ extend: textFieldInputStyles });

export type ColorFieldProps = Omit<AriaColorFieldProps, 'className'> &
  FieldHeaderProps &
  ValidationDependenciesProps & {
    /** The visible label. A field for a hexadecimal color requires `label` or `aria-label`. */
    label?: string;
    /** The error displayed under the field. Setting it marks the field as invalid. */
    errorMessage?: string;
    /** Placeholder text, such as an example value. It does not replace the label. */
    placeholder?: string;
    /** Additional class names for layout, such as a width. */
    className?: string;
  };

/**
 * A text field for a hexadecimal color, or for the number of one `channel`.
 */
export const ColorField = ({
  label,
  optionalText,
  info,
  description,
  errorMessage,
  placeholder,
  className,
  validationDependencies,
  ...rest
}: ColorFieldProps) => {
  const field = useRef<HTMLDivElement>(null);
  // Inside a `ColorPicker` the field takes its value from the picker's context, not from `value`,
  // and the picker's other controls (an area, a swatch) set it: the shown error follows that value
  // too, so it clears once another control has fixed the color.
  const fromPicker = useSlottedContext(ColorFieldContext, rest.slot);
  useShownErrorFollowsValue(
    field,
    rest.value ?? fromPicker?.value,
    validationDependencies,
  );
  return (
    <AriaColorField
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
            <Input
              placeholder={placeholder}
              className={(renderProps) =>
                colorFieldInputStyles({ ...renderProps, isReadOnly })
              }
            />
            <FieldError className={parts.error()}>{errorMessage}</FieldError>
          </>
        );
      }}
    </AriaColorField>
  );
};
