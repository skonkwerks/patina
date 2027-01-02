'use client';

import { IconEye, IconEyeOff } from '@tabler/icons-react';
import { useEffect, useRef, useState } from 'react';
import {
  FieldError,
  Group,
  Input,
  TextField as AriaTextField,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { fieldBoxStyles, fieldStyles } from '../../internal/field.js';
import { FieldHeader } from '../../internal/fieldheader.js';
import { useMessages } from '../../internal/messages.js';
import {
  useFollowedValue,
  useShownErrorFollowsValue,
} from '../../internal/shownerror.js';
import type { TextFieldProps } from '../textfield/index.js';
import ToggleBase from '../togglegroup/base.js';
import { iconToggleStyles } from '../togglegroup/styles.js';

/**
 * The parts inside the box: the input, without the reveal button Edge draws in a password input of
 * its own, and the toggle, a ghost icon toggle made 24px as the date picker's calendar button is,
 * so its focus ring stays inside the box's border.
 */
export const passwordFieldStyles = tv({
  slots: {
    input:
      'placeholder:text-input-placeholder h-full min-w-0 flex-1 bg-transparent px-3 text-ellipsis outline-0 [&::-ms-reveal]:hidden',
    toggle: 'me-1 size-6 outline-offset-0',
    icon: 'size-4',
  },
});

/** The box: the shared field box, without its ring while the toggle draws its own. */
export const passwordFieldBoxStyles = tv({
  extend: fieldBoxStyles,
  base: 'flex h-8 items-center has-[>button[data-focus-visible]]:outline-0',
});

export type PasswordFieldProps = Omit<
  TextFieldProps,
  'type' | 'inputMode' | 'autoComplete'
> & {
  /**
   * Whether password managers fill in the saved password (`current-password`) or suggest and save a
   * new one (`new-password`). Defaults to `current-password`.
   */
  autoComplete?: 'current-password' | 'new-password' | 'off';
};

/**
 * A text field for a password, with a toggle that shows the characters. They are hidden again when
 * the surrounding form is submitted or reset.
 */
export const PasswordField = ({
  label,
  optionalText,
  info,
  description,
  errorMessage,
  placeholder,
  className,
  validationDependencies,
  autoComplete = 'current-password',
  ...rest
}: PasswordFieldProps) => {
  const field = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const words = useMessages().passwordField;
  const { followed, onChange } = useFollowedValue(rest.value, rest.onChange);
  useShownErrorFollowsValue(field, followed, validationDependencies);
  // Hidden before the browser reads the form, so that it neither saves the password as ordinary
  // text for its suggestions nor leaves it on the screen while the request is under way. Listened
  // for on the document, since the field may join a form after it mounts (`form`).
  useEffect(() => {
    const document = input.current?.ownerDocument;
    const hide = (event: Event) => {
      if (event.target === input.current?.form) {
        setIsVisible(false);
      }
    };
    document?.addEventListener('submit', hide, true);
    document?.addEventListener('reset', hide, true);
    return () => {
      document?.removeEventListener('submit', hide, true);
      document?.removeEventListener('reset', hide, true);
    };
  }, []);
  const styles = passwordFieldStyles();
  return (
    <AriaTextField
      // A visible password is never spell-checked: some browsers send the text to a service for it.
      spellCheck='false'
      autoCorrect='off'
      {...rest}
      ref={field}
      type={isVisible ? 'text' : 'password'}
      autoComplete={autoComplete}
      onChange={onChange}
      // An explicit isInvalid makes React Aria skip `validate` and native constraints, so it is set
      // only for a caller's error.
      isInvalid={errorMessage === undefined ? rest.isInvalid : true}
      className={fieldStyles().root({ className })}
    >
      {({ isDisabled, isInvalid, isReadOnly }) => (
        <>
          <FieldHeader
            label={label}
            optionalText={optionalText}
            info={info}
            description={description}
            isDisabled={isDisabled}
          />
          <Group
            role='presentation'
            isDisabled={isDisabled}
            isInvalid={isInvalid}
            className={(renderProps) =>
              passwordFieldBoxStyles({ ...renderProps, isReadOnly })
            }
          >
            <Input
              ref={input}
              autoCapitalize='none'
              placeholder={placeholder}
              className={styles.input()}
            />
            <ToggleBase
              aria-label={words.showLabel}
              tooltip={words.showLabel}
              hasTrigger
              isSelected={isVisible}
              onChange={setIsVisible}
              isDisabled={isDisabled}
              styles={(state) =>
                iconToggleStyles({
                  ...state,
                  // Inside a disabled field the box is already faded; a second fade would compound.
                  isDisabled: false,
                  variant: 'ghost',
                  size: 'sm',
                  className: styles.toggle(),
                })
              }
            >
              {isVisible ? (
                <IconEyeOff aria-hidden className={styles.icon()} />
              ) : (
                <IconEye aria-hidden className={styles.icon()} />
              )}
            </ToggleBase>
          </Group>
          <FieldError className={fieldStyles().error()}>
            {errorMessage}
          </FieldError>
        </>
      )}
    </AriaTextField>
  );
};
PasswordField.displayName = 'PasswordField';
