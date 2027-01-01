'use client';

import { tv } from 'tailwind-variants';

import { ButtonBase, spinnerSizeFor } from '../button/base.js';
import type { ButtonProps } from '../button/index.js';
import { buttonStyles } from '../button/index.js';

/**
 * The icon button's look: the button look (`variant`, `tone`, `size`, `radius`) as a square of the
 * size's height, or a circle with `radius='full'`.
 */
export const iconButtonStyles = tv({
  extend: buttonStyles,
  compoundVariants: [
    { size: 'sm', class: 'w-7 px-0' },
    { size: 'md', class: 'w-8 px-0' },
    { size: 'lg', class: 'w-9 px-0' },
  ],
});

export type IconButtonProps = Omit<ButtonProps, 'aria-label' | 'tooltip'> & {
  /** The accessible name. Required because the button has no visible text. */
  'aria-label': string;
  /**
   * Whether the accessible name is displayed in a tooltip on hover and focus. Defaults to `false`.
   */
  hasTooltip?: boolean;
};

/**
 * A `Button` that displays only an icon.
 */
export const IconButton = ({
  variant = 'ghost',
  tone,
  size,
  radius,
  hasTooltip = false,
  ...rest
}: IconButtonProps) => (
  <ButtonBase
    {...rest}
    tooltip={hasTooltip ? rest['aria-label'] : undefined}
    styles={(state) =>
      iconButtonStyles({ ...state, variant, tone, size, radius })
    }
    pendingIndicator='replace'
    spinnerSize={spinnerSizeFor(size)}
  />
);
