'use client';

import {
  type FocusEvent,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
} from 'react';

/**
 * Keeps the focus in the chart when the part that holds it goes away, as Patina's `Carousel` does:
 * the plot stops being a Tab stop, or the legend, the view's choice or the table leaves, when a
 * read ends empty or the series change. The chart's root takes the focus, where it stands, so it
 * never falls to the page. `parts` names which parts stand now; each change of it is checked.
 *
 * Whether the focus is in the chart is kept from focus events: a part React removes takes the focus
 * with it, and the browser says so late, as a blur toward nothing, or not at all. A press anywhere
 * else on the page is the person leaving.
 */
export const useKeepFocus = (
  root: RefObject<HTMLElement | null>,
  parts: string,
) => {
  const holdsFocus = useRef(false);

  // A subscription to the document, which React does not render.
  useEffect(() => {
    const page = root.current?.ownerDocument;
    if (page === undefined) {
      return;
    }
    const onPointerDown = (event: PointerEvent) => {
      if (
        !(event.target instanceof Node) ||
        !root.current?.contains(event.target)
      ) {
        holdsFocus.current = false;
      }
    };
    page.addEventListener('pointerdown', onPointerDown, true);
    return () => page.removeEventListener('pointerdown', onPointerDown, true);
  }, [root]);

  // After the parts change, and before the browser moves a lost focus to the page. The focus is
  // lost when it is on the page, or on an element in the chart that no longer takes it (the plot,
  // once it has nothing to move through, loses its `tabindex`).
  useLayoutEffect(() => {
    const element = root.current;
    if (element === null || !holdsFocus.current) {
      return;
    }
    const page = element.ownerDocument;
    const active = page.activeElement;
    const isLost =
      active === null ||
      active === page.body ||
      (active !== element &&
        active instanceof HTMLElement &&
        element.contains(active) &&
        !active.hasAttribute('tabindex') &&
        active.tabIndex < 0);
    if (isLost) {
      element.focus({ preventScroll: true });
    }
  }, [root, parts]);

  return {
    // React bubbles a portal's focus to its owner, so a popover opened from the chart (a filter's)
    // would seem to hold the chart's focus; only an element inside the chart in the page counts.
    onFocus: (event: FocusEvent<HTMLElement>) => {
      if (
        event.target instanceof Node &&
        event.currentTarget.contains(event.target)
      ) {
        holdsFocus.current = true;
      }
    },
    onBlur: (event: FocusEvent<HTMLElement>) => {
      // A blur toward nothing may be the loss the effect above makes good, so it is kept.
      if (
        event.relatedTarget !== null &&
        !event.currentTarget.contains(event.relatedTarget)
      ) {
        holdsFocus.current = false;
      }
    },
  };
};
