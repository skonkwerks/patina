'use client';

import type { Ref } from 'react';
import {
  TokenField as AriaTokenField,
  type TokenFieldProps as AriaTokenFieldProps,
  type TokenFieldValue,
  TokenInput,
  type TokenInputProps,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { fieldBoxStyles, fieldStyles } from '../../internal/field.js';
import {
  FieldHeader,
  type FieldHeaderProps,
} from '../../internal/fieldheader.js';

/**
 * The editable area: the shared field box, one line tall, or a few lines while it takes line
 * breaks. While it is empty it shows its placeholder. The CSS `:empty` is written out, because the
 * React Aria Tailwind plugin's `empty:` reads a `data-empty` the token input does not set.
 */
export const tokenInputStyles = tv({
  extend: fieldBoxStyles,
  base: '[&:empty]:before:text-input-placeholder min-h-8 cursor-text px-3 py-1.5 leading-5 break-words whitespace-pre-wrap [&:empty]:before:content-[attr(data-placeholder)]',
  variants: {
    allowsNewlines: { true: 'min-h-24' },
  },
});

export type TokenFieldProps<V extends TokenFieldValue = TokenFieldValue> = Omit<
  AriaTokenFieldProps<V>,
  'className' | 'children'
> &
  FieldHeaderProps & {
    /** The visible label. Set `aria-label` when there is none. */
    label?: string;
    /** Placeholder text, such as an example value. It does not replace the label. */
    placeholder?: string;
    /** Renders a token of the value, typically as a `Token`. */
    children: TokenInputProps<V>['children'];
    /** A ref to the editable element. */
    inputRef?: Ref<HTMLDivElement>;
    /** Additional class names for layout, such as a width. */
    className?: string;
  };

/**
 * A text field whose value contains tokens, such as mentions or tags.
 */
export const TokenField = <V extends TokenFieldValue = TokenFieldValue>({
  label,
  optionalText,
  info,
  description,
  placeholder,
  inputRef,
  children,
  className,
  ...rest
}: TokenFieldProps<V>) => (
  <AriaTokenField {...rest} className={fieldStyles().root({ className })}>
    {({ isDisabled }) => (
      <>
        <FieldHeader
          label={label}
          optionalText={optionalText}
          info={info}
          description={description}
          isDisabled={isDisabled}
        />
        <TokenInput<V>
          ref={inputRef}
          data-placeholder={placeholder}
          // A text field shows the focus ring whenever it holds the focus, by pointer too, as the
          // text input wrappers do.
          className={({ isFocused, isDisabled: isInputDisabled, isReadOnly }) =>
            tokenInputStyles({
              isFocusVisible: isFocused,
              isDisabled: isInputDisabled,
              isReadOnly,
              allowsNewlines: rest.allowsNewlines ?? false,
            })
          }
        >
          {children}
        </TokenInput>
      </>
    )}
  </AriaTokenField>
);
