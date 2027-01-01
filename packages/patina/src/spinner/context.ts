'use client';

import { createContext, type ReactNode } from 'react';

/**
 * The properties that `renderGlyph` must set on its `svg` element.
 */
export type SpinnerGlyphProps = Readonly<{
  /** The class names for the size and rotation. */
  className: string;
  /** `img` when the spinner has an accessible name. */
  role: 'img' | undefined;
  /** The accessible name of the spinner. */
  'aria-label': string | undefined;
  /** Whether the spinner is hidden from assistive technology. */
  'aria-hidden': true | undefined;
}>;

/**
 * Renders the `svg` of a custom spinner. Pass the properties to the root element. Use a square,
 * centered `viewBox`, the color `currentColor` and no animation.
 */
export type RenderSpinnerGlyph = (props: SpinnerGlyphProps) => ReactNode;

/** The app's glyph, which every spinner draws; none, and a spinner draws Patina's ring. */
export const SpinnerGlyphContext = createContext<RenderSpinnerGlyph | null>(
  null,
);
