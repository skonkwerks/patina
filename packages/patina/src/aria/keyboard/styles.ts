import { tv } from 'tailwind-variants';

/**
 * A key of a keyboard: its text in the color of the text it stands in, in a small outlined box, so
 * it can stand on any layer.
 */
export const keyboardStyles = tv({
  base: 'inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded border border-current/30 px-1 font-sans text-xs leading-none font-medium whitespace-nowrap',
});
