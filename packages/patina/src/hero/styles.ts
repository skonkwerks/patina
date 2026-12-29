import { tv } from 'tailwind-variants';

/**
 * The hero: a section that opens a page, at least 16rem tall, with its copy at the start in a
 * readable measure over a decorative backdrop that fills the whole section behind it. The copy
 * stands on the canvas, in its tokens, as a page's header does. The backdrop lets the pointer
 * through and is not drawn in forced colors or in print. A mask, in the hero's own box, keeps it
 * out from behind the copy's column (the measure's width, 42rem, or the whole hero where it is
 * narrower) and brings it in over the next 12rem, so the copy keeps the contrast the theme gives it against
 * the canvas, at every width, whatever the backdrop draws: on a phone, where the copy fills the
 * hero, the backdrop is out of the way.
 */
export const heroStyles = tv({
  slots: {
    // The copy's measure and the backdrop's fade, which the content and the mask both read, and the
    // mask's direction, which right-to-left flips.
    root: 'relative isolate flex min-h-64 flex-col justify-center py-10 [--hero-fade:12rem] [--hero-mask-direction:to_right] [--hero-measure:42rem] sm:py-16 rtl:[--hero-mask-direction:to_left]',
    backdrop:
      'pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(var(--hero-mask-direction),transparent_min(var(--hero-measure),100%),black_calc(min(var(--hero-measure),100%)_+_var(--hero-fade)))] select-none print:hidden forced-colors:hidden',
    content: 'flex max-w-(--hero-measure) flex-col gap-6',
    title:
      'text-canvas-foreground text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl',
    description: 'text-canvas-foreground-muted text-lg leading-8 text-pretty',
    actions: 'flex flex-wrap gap-3',
  },
});
