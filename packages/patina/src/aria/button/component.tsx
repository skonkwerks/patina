'use client';

import type { Ref } from 'react';
import type { ButtonProps as AriaButtonProps } from 'react-aria-components';

import { ButtonBase, spinnerSizeFor } from './base.js';
import { type ButtonStyleProps, buttonStyles } from './styles.js';

export type ButtonProps = Omit<AriaButtonProps, 'className'> &
  ButtonStyleProps & {
    /** Additional class names for layout, such as margins. */
    className?: string;
    /**
     * The explanation of why the button is disabled, displayed in a tooltip on hover and focus.
     * Setting it disables the button, which stays focusable. Do not place such a button in a
     * trigger, such as `DialogTrigger`, because pressing it still opens the overlay.
     */
    disabledReason?: string;
    /** Text displayed in a tooltip on hover and focus while the button is enabled. */
    tooltip?: string;
    /** A ref to the button element. */
    ref?: Ref<HTMLButtonElement>;
  };

/**
 * Performs an action when pressed.
 */
export const Button = ({
  variant,
  tone,
  size,
  radius,
  ...rest
}: ButtonProps) => (
  <ButtonBase
    {...rest}
    styles={(state) => buttonStyles({ ...state, variant, tone, size, radius })}
    pendingIndicator='leading'
    spinnerSize={spinnerSizeFor(size)}
  />
);
