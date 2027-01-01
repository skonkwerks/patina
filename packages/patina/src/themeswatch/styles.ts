import { tv } from 'tailwind-variants';

/**
 * The strip of a theme's colors. It fills its container, and each color takes an equal share of its
 * width. A container that takes its size from the strip gets a small one. The edge keeps a strip whole where one of its colors is the one behind it. Forced colors
 * would paint every color the same, and here the colors are the content.
 */
export const themeSwatchStyles = tv({
  slots: {
    base: 'border-control-border flex size-full overflow-hidden rounded border forced-color-adjust-none',
    color: 'min-h-2 w-4 min-w-0 grow',
  },
});
