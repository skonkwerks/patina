import type { Color } from 'react-aria-components';

/** A palette whose colors have names of their own. */
export const palette = [
  { color: '#d20f39', name: 'Cherry' },
  { color: '#fe640b', name: 'Tangerine' },
  { color: '#df8e1d', name: 'Honey' },
  { color: '#40a02b', name: 'Fern' },
  { color: '#179299', name: 'Lagoon' },
  { color: '#1e66f5', name: 'Ocean' },
  { color: '#8839ef', name: 'Violet' },
] as const;

/**
 * A color held as React Aria gives it, or as the text it started from, which is written in the
 * format it is shown in, so the text reads the same before and after the first change.
 */
export type HeldColor = string | Color;

/** The formats a color is shown in on this page. */
export type ShownFormat = 'hex' | 'rgba';

/** A held color as text: hex, such as "#1E66F5", or with its alpha, "rgba(30, 102, 245, 0.8)". */
export const textOf = (color: HeldColor, format: ShownFormat = 'hex') =>
  typeof color === 'string' ? color : color.toString(format);
