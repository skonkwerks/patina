'use client';

import type { ReactNode } from 'react';

import { imageOverlayStyles } from './styles.js';

export type ImageOverlayProps = {
  /** An icon with `aria-hidden`. Its size is set by the component. */
  children: ReactNode;
  /**
   * The meaning of the icon for assistive technology. Without it, the overlay is hidden from
   * assistive technology.
   */
  'aria-label'?: string;
  /** Additional class names for the position, such as `absolute top-2 right-2`. */
  className?: string;
};

/**
 * An icon on a contrasting background, displayed over a picture. It is not interactive.
 */
export const ImageOverlay = ({
  children,
  'aria-label': ariaLabel,
  className,
}: ImageOverlayProps) => (
  <span
    role={ariaLabel === undefined ? undefined : 'img'}
    aria-label={ariaLabel}
    aria-hidden={ariaLabel === undefined ? true : undefined}
    className={imageOverlayStyles({ className })}
  >
    {children}
  </span>
);
