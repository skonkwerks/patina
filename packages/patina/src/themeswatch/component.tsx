'use client';

import { themeSwatchStyles } from './styles.js';

/**
 * The tokens a swatch draws, the ones that tell themes apart first: the accent, the page and its
 * text, then the chart palette's hues. Its blue is left out, as it is the accent in most themes.
 */
const COLORS = [
  'bg-primary',
  'bg-canvas',
  'bg-canvas-foreground',
  'bg-chart-5',
  'bg-chart-6',
  'bg-chart-4',
  'bg-chart-7',
  'bg-chart-3',
  'bg-chart-2',
  'bg-chart-8',
] as const;

export type ThemeSwatchProps = {
  /**
   * The `id` of the theme: the value of `data-patina-theme` its CSS file defines. The file must be
   * imported, otherwise the swatch displays the colors of the current theme.
   */
  theme: string;
  /**
   * The number of colors, from `1` to `10`: the primary color, the canvas and its text, then the
   * chart colors. Defaults to `5`.
   */
  colorCount?: number;
  /** Additional class names for layout and size, such as `h-4 w-20`. */
  className?: string;
};

/**
 * A strip of the colors of a theme, in the current light or dark mode. It fills its container, and
 * is hidden from assistive technology: display the name of the theme next to it.
 */
export const ThemeSwatch = ({
  theme,
  colorCount = 5,
  className,
}: ThemeSwatchProps) => {
  const styles = themeSwatchStyles();
  return (
    <span
      aria-hidden
      data-patina-theme={theme}
      className={styles.base({ className })}
    >
      {COLORS.slice(0, Math.max(1, colorCount)).map((color) => (
        <span key={color} className={styles.color({ className: color })} />
      ))}
    </span>
  );
};
