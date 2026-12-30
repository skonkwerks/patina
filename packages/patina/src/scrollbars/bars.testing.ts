/*
 * For stories only; never built or shipped (`tsconfig.build.json` leaves out `*.testing.ts`).
 */
import { nextFrames } from '../internal/frame.testing.js';

/** How far two edges may stand apart for a fraction of a pixel, in pixels. */
const ROUNDING_PX = 1;

/**
 * What is wrong with the scrollbar of an element that should overflow and scroll under Patina's:
 * the browser's hidden, and Patina's beside it, over its box, shown as it scrolls. Empty when
 * nothing is.
 */
export const drawnBarsFaults = async (scroller: HTMLElement) => {
  const view = scroller.ownerDocument.defaultView ?? window;
  const bars = scroller.parentElement?.querySelector<HTMLElement>(
    ':scope > [data-scroll-bars]',
  );
  if (!bars) {
    return ['no scrollbar of Patina stands beside it'];
  }
  scroller.scrollTop = scroller.scrollHeight;
  await nextFrames(view);
  await nextFrames(view);
  const over = bars.getBoundingClientRect();
  const under = scroller.getBoundingClientRect();
  const isOver = (['top', 'right', 'height'] as const).every(
    (edge) => Math.abs(over[edge] - under[edge]) < ROUNDING_PX,
  );
  return [
    scroller.scrollTop > 0 ? null : 'it does not scroll',
    view.getComputedStyle(scroller).scrollbarWidth === 'none'
      ? null
      : "the browser's scrollbar shows",
    bars.hasAttribute('data-shown') ? null : "Patina's scrollbar is hidden",
    isOver ? null : "Patina's scrollbar does not lie over it",
  ].filter((fault) => fault !== null);
};
