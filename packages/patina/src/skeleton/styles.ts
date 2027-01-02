import { tv } from 'tailwind-variants';

/**
 * A skeleton is filled with a faint tint of the color of the text it stands in, so it shows on
 * every layer. A forced colors mode removes the fill and draws an outline in its place.
 *
 * A line of text takes the height of one line of the text it stands in (`line`), and its bar the
 * height of the letters (`bar`), so nothing moves when the text replaces it.
 */
export const skeletonStyles = tv({
  slots: {
    root: 'block',
    line: 'flex h-lh items-center',
    bar: 'h-[0.7em] w-full rounded-sm data-short:w-3/5',
  },
  variants: {
    shape: {
      text: {
        bar: 'animate-pulse bg-current/15 motion-reduce:animate-none forced-colors:border',
      },
      box: {
        root: 'animate-pulse rounded-md bg-current/15 motion-reduce:animate-none forced-colors:border',
      },
      circle: {
        root: 'size-10 shrink-0 animate-pulse rounded-full bg-current/15 motion-reduce:animate-none forced-colors:border',
      },
    },
  },
});
