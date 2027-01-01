'use client';

import { use } from 'react';
import type { VariantProps } from 'tailwind-variants';

import { SpinnerGlyphContext, type SpinnerGlyphProps } from './context.js';
import { spinnerStyles } from './styles.js';

export type SpinnerProps = VariantProps<typeof spinnerStyles> & {
  /**
   * The accessible name, such as "Loading". Without it, the spinner is hidden from assistive
   * technology.
   */
  'aria-label'?: string;
  /** Additional class names, such as a custom size. */
  className?: string;
};

/** Patina's own glyph: a faint ring with a quarter arc on it, in the color of the text it stands in. */
const renderRing = (props: SpinnerGlyphProps) => (
  <svg viewBox='0 0 24 24' fill='none' {...props}>
    <circle
      cx='12'
      cy='12'
      r='9'
      stroke='currentColor'
      strokeOpacity='0.25'
      strokeWidth='3'
    />
    <path
      d='M21 12a9 9 0 0 0 -9 -9'
      stroke='currentColor'
      strokeWidth='3'
      strokeLinecap='round'
    />
  </svg>
);

/**
 * A progress indicator for an operation of unknown duration. It uses the color of the surrounding
 * text and does not rotate when the user prefers reduced motion.
 */
export const Spinner = ({
  'aria-label': ariaLabel,
  size,
  className,
}: SpinnerProps) => {
  const renderGlyph = use(SpinnerGlyphContext) ?? renderRing;
  return renderGlyph({
    className: spinnerStyles({ size, className }),
    // Named, it is an image; without a name, decoration hidden from assistive technology.
    role: ariaLabel === undefined ? undefined : 'img',
    'aria-label': ariaLabel,
    'aria-hidden': ariaLabel === undefined ? true : undefined,
  });
};
