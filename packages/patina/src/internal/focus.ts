import { tv } from 'tailwind-variants';

/**
 * The one focus ring: visible for keyboard focus only, drawn with the focus-ring token. Exported
 * for a control of an app's own that Patina does not have, so it draws the same ring: extend it
 * (`tv({ extend: focusRing, base: '...' })`) and pass React Aria's `isFocusVisible`. A style with
 * slots keeps the element's own classes in the top-level `base`: a slot named `base` drops the
 * ring's own base, and the element loses the ring's color and offset. A class that changes one of
 * the ring's own, such as an inset offset, goes in `compoundVariants`, which come after the ring's
 * base and variants, so it wins over theirs.
 */
export const focusRing = tv({
  base: 'outline-focus-ring outline-offset-2 forced-colors:outline-[Highlight]',
  variants: {
    isFocusVisible: {
      false: 'outline-0',
      true: 'outline-2',
    },
  },
});

/**
 * The same ring on an element that has no React Aria render state to say when the keyboard
 * focuses it (a plain element that takes the focus, or React Aria's `Dialog`): the browser's own
 * `:focus-visible` shows it, for keyboard focus only.
 */
export const focusVisibleRing = tv({
  extend: focusRing,
  base: 'outline-0 focus-visible:outline-2',
});
