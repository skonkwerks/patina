'use client';

import type { ReactNode } from 'react';

import { iconMarkStyles } from './styles.js';

export type IconMarkProps = {
  /** An icon with `aria-hidden`. Its size is set by the component. */
  children: ReactNode;
  /** The meaning of the icon for assistive technology. */
  'aria-label': string;
  /** Additional class names for layout, such as margins. */
  className?: string;
};

/**
 * A small icon with a meaning, displayed inline with text. It is not interactive and has no
 * tooltip.
 */
export const IconMark = ({
  children,
  'aria-label': ariaLabel,
  className,
}: IconMarkProps) => (
  <span
    role='img'
    aria-label={ariaLabel}
    className={iconMarkStyles({ className })}
  >
    {children}
  </span>
);
