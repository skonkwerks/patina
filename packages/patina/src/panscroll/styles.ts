import { tv } from 'tailwind-variants';

/**
 * The wrapper `PanScroll` draws around its children: it takes no room of its own, and its text
 * cannot be selected by a mouse drag, which is a pan there.
 */
export const panScrollStyles = tv({ base: 'min-w-0 select-none' });

/**
 * What a scroller `PanScroll` drives applies to its items, the one place `PAN_MOVING`,
 * `PAN_OVERSCROLL` and `PAN_HELD` (`pan.ts`) are written as Tailwind classes: while it pans, its
 * items ignore the pointer and are kept ready to move; while they rebound past an end, they shift
 * by `--pan-overscroll`. An item a held press has picked up lifts: it rises a little, with the
 * shadow a popover stands on, and the pointer becomes the grabbing hand, so the hold shows in
 * every mode and by more than color. The rise is a step, not a movement, so reduced motion keeps
 * it. A scroller adds these classes to its own, as `MediaStrip`'s row does.
 */
export const panScrollTargetStyles = tv({
  base: [
    'data-[panning]:*:pointer-events-none data-[panning]:*:will-change-[translate] [&>*]:[translate:var(--pan-overscroll)]',
    '[&>[data-held]]:-translate-y-1 [&>[data-held]]:cursor-grabbing [&>[data-held]]:shadow-lg',
  ],
});
