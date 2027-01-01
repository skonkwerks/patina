'use client';

import { themeSwatchStyles } from './styles.js';

/** The colors a theme shows, in its own order: its `--patina-swatch-*`, or the defaults in theme.css. */
const COLORS = [
  'bg-(--patina-clr-swatch-1)',
  'bg-(--patina-clr-swatch-2)',
  'bg-(--patina-clr-swatch-3)',
  'bg-(--patina-clr-swatch-4)',
  'bg-(--patina-clr-swatch-5)',
  'bg-(--patina-clr-swatch-6)',
  'bg-(--patina-clr-swatch-7)',
  'bg-(--patina-clr-swatch-8)',
  'bg-(--patina-clr-swatch-9)',
  'bg-(--patina-clr-swatch-10)',
] as const;

export type ThemeSwatchProps = {
  /**
   * The `id` of the theme: the value of `data-patina-theme` its CSS file defines. The file must be
   * imported, otherwise the swatch displays the colors of the current theme.
   */
  theme: string;
  /**
   * The number of colors, from `1` to `10`, in the order the theme defines with `--patina-swatch-1`
   * to `--patina-swatch-10`. Defaults to `5`.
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
