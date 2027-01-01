'use client';

import type { ReactNode } from 'react';

import { type RenderSpinnerGlyph, SpinnerGlyphContext } from './context.js';

export type SpinnerProviderProps = {
  /** Renders the custom spinner. */
  renderGlyph: RenderSpinnerGlyph;
  /** The application. */
  children: ReactNode;
};

/**
 * Replaces the spinner of all components, such as pending buttons. Render it once around the
 * application.
 */
export const SpinnerProvider = ({
  renderGlyph,
  children,
}: SpinnerProviderProps) => (
  <SpinnerGlyphContext value={renderGlyph}>{children}</SpinnerGlyphContext>
);
