'use client';

import { type FocusEvent, type RefObject, useEffect, useRef } from 'react';

import { isFromWithin } from '../../internal/keytarget.js';

/**
 * Keeps the focus in a carousel when what holds it goes away, private to the family: `focusProps`
 * go on the carousel's element, and `keepFocus` is called after a change that can take away what
 * holds the focus, before the browser moves a lost focus to the page. The carousel's element then
 * takes it, where it stands, without scrolling the page. A slide out of view is inert, and the
 * focus left inside one is lost too. Focus lost from something opened from the carousel, such as a
 * menu, is React Aria's to give back to what opened it first; the carousel takes it a frame later,
 * when that has gone too.
 */
export const useKeptFocus = (region: RefObject<HTMLDivElement | null>) => {
  // Whether the focus is in the carousel, or left it for nowhere while the person stayed. A control
  // the carousel removes or disables takes the focus with it, and the browser says so late, as a
  // blur toward nothing, or not at all; focus events are the only record of where the focus was,
  // and React keeps none. A press anywhere else on the page is the person leaving.
  const holdsFocus = useRef(false);
  // Whether that focus was last in something opened from the carousel and drawn elsewhere.
  const wasInOpened = useRef(false);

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

  const takeLostFocus = () => {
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
  };

  return {
    keepFocus: () => {
      if (wasInOpened.current) {
        // React Aria (3.54.0, `useRestoreFocus`) gives the focus back in a frame it asks for as the
        // overlay goes, and only while nothing else has it, so this asks for its frame after. Check
        // it on every upgrade: the story "Actions In A Carousel" fails if it changes.
        region.current?.ownerDocument.defaultView?.requestAnimationFrame(
          takeLostFocus,
        );
      } else {
        takeLostFocus();
      }
    },
    focusProps: {
      onFocus: (event: FocusEvent<HTMLDivElement>) => {
        holdsFocus.current = true;
        wasInOpened.current = !isFromWithin(event);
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
