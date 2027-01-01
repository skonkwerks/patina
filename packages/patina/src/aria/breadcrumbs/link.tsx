'use client';

import {
  Link as AriaLink,
  type LinkProps as AriaLinkProps,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { focusRing } from '../../internal/focus.js';

export const breadcrumbLinkStyles = tv({
  extend: focusRing,
  base: 'min-w-0 rounded-sm break-words underline-offset-4',
  variants: {
    isCurrent: {
      true: 'text-canvas-foreground-muted cursor-default font-normal',
      false: 'text-canvas-foreground hover:underline',
    },
  },
});

export type BreadcrumbLinkProps = Omit<AriaLinkProps, 'className'> & {
  /** Additional class names for layout, such as margins. */
  className?: string;
};

/**
 * The link of a `Breadcrumb`.
 */
export const BreadcrumbLink = ({
  className,
  ...props
}: BreadcrumbLinkProps) => (
  <AriaLink
    {...props}
    className={(state) => breadcrumbLinkStyles({ ...state, className })}
  />
);
