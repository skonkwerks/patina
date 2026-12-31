import { type FocusEvent, type RefObject, useEffect, useRef } from 'react';

/**
 * Keeps the focus in a carousel when what holds it goes away, private to the family: `focusProps`
 * go on the carousel's element, and `keepFocus` is called after a change that can take away what
 * holds the focus, before the browser moves a lost focus to the page. The carousel's element then
 * takes it, where it stands, without scrolling the page. A slide out of view is inert, and the
 * focus left inside one is lost too.
 */
export const useKeptFocus = (region: RefObject<HTMLDivElement | null>) => {
  // Whether the focus is in the carousel, or left it for nowhere while the person stayed. A control
  // the carousel removes or disables takes the focus with it, and the browser says so late, as a
  // blur toward nothing, or not at all; focus events are the only record of where the focus was,
  // and React keeps none. A press anywhere else on the page is the person leaving.
  const holdsFocus = useRef(false);

  // A press outside the carousel moves the focus there, or to nothing when what is pressed takes
  // none (the page's background): either way the person has left, and the carousel no longer keeps
  // a focus it lost. A subscription to the document, which React does not render.
  useEffect(() => {
    const page = region.current?.ownerDocument;
    if (page === undefined) {
      return;
    }
    const onPointerDown = (event: PointerEvent) => {
      if (
        !(event.target instanceof Node) ||
        !region.current?.contains(event.target)
      ) {
        holdsFocus.current = false;
      }
    };
    page.addEventListener('pointerdown', onPointerDown, true);
    return () => page.removeEventListener('pointerdown', onPointerDown, true);
  }, [region]);

  return {
    keepFocus: () => {
      const element = region.current;
      if (element === null || !holdsFocus.current) {
        return;
      }
      const page = element.ownerDocument;
      const active = page.activeElement;
      const isLost =
        active === null ||
        active === page.body ||
        (element.contains(active) && active.closest('[inert]') !== null);
      if (isLost) {
        element.focus({ preventScroll: true });
      }
    },
    focusProps: {
      onFocus: () => {
        holdsFocus.current = true;
      },
      onBlur: (event: FocusEvent<HTMLDivElement>) => {
        // A blur toward nothing may be the loss `keepFocus` makes good, so it is kept.
        if (
          event.relatedTarget !== null &&
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          holdsFocus.current = false;
        }
      },
    },
  };
};
