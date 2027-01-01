'use client';

import {
  Link as AriaLink,
  type LinkProps as AriaLinkProps,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { DISABLED } from '../../internal/disabled.js';
import { focusRing } from '../../internal/focus.js';

/**
 * A text link: in the primary color and always underlined, since a link in running text must be
 * told apart from the text by more than its color. Hover thickens the underline.
 */
export const linkStyles = tv({
  extend: focusRing,
  base: 'text-primary hover:text-primary-hover cursor-pointer rounded-sm underline underline-offset-4 hover:decoration-2',
  variants: { isDisabled: { true: DISABLED } },
});

export type LinkProps = Omit<AriaLinkProps, 'className'> & {
  /** Additional class names for layout, such as margins. */
  className?: string;
};

/**
 * A text link. Provide the navigation function of the router with the `RouterProvider` of React
 * Aria.
 */
export const Link = ({ className, ...props }: LinkProps) => (
  <AriaLink
    {...props}
    className={(state) => linkStyles({ ...state, className })}
  />
);
