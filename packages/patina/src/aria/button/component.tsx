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
 * The button with a text label, optionally with an icon beside the text: React Aria semantics,
 * token colors, one focus ring. Its look is `variant` × `tone` × `size` × `radius` (see
 * `buttonStyles`). A button that shows only an icon is an `IconButton`. While `isPending`, a
 * decorative spinner leads the label and presses are ignored; the label itself never changes, and
 * React Aria announces the pending state to assistive technology.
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
