'use client';

import {
  Link as AriaLink,
  type LinkProps as AriaLinkProps,
} from 'react-aria-components';

import { type ButtonStyleProps, buttonStyles } from '../button/index.js';

export type LinkButtonProps = Omit<AriaLinkProps, 'className'> &
  ButtonStyleProps & {
    /** Additional class names for layout, such as margins. */
    className?: string;
  };

/**
 * A link with the appearance of a `Button`, for navigation that is presented as an action.
 */
export const LinkButton = ({
  variant,
  tone,
  size,
  radius,
  className,
  ...props
}: LinkButtonProps) => (
  <AriaLink
    {...props}
    className={(state) =>
      buttonStyles({
        ...state,
        variant,
        tone,
        size,
        radius,
        className,
      })
    }
  />
);
