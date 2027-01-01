'use client';

import { type FocusEvent, useLayoutEffect, useRef } from 'react';

import { focusPageHeading } from '../../header/index.js';
import { isFromWithin } from '../../internal/keytarget.js';

/**
 * Gives the focus back when the tray goes with the focus in it, private to the family, whatever
 * emptied it: its close control, the last item's removal or its action. It goes to what had the
 * focus before the tray did, such as the control that picked the last item; when that has gone too,
 * to the dialog the tray stood in, or to the page's heading.
 */
export const useTrayFocus = (isEmpty: boolean) => {
  // Where the focus is and was: facts of the page, which React does not hold and nothing renders.
  const isWithin = useRef(false);
  const cameFrom = useRef<HTMLElement | null>(null);
  const dialog = useRef<HTMLElement | null>(null);

  // Before the browser paints, as the tray leaves with the focus in it.
  useLayoutEffect(() => {
    if (!isEmpty || !isWithin.current) {
      return;
    }
    isWithin.current = false;
    const active = document.activeElement;
    if (active !== null && active !== document.body) {
      return;
    }
    const next = [cameFrom.current, dialog.current].find(
      (element) => element?.isConnected,
    );
    if (next) {
      next.focus({ preventScroll: true });
    } else {
      focusPageHeading();
    }
  }, [isEmpty]);

  return {
    onFocus: (event: FocusEvent<HTMLElement>) => {
      // Not from something its action opened, such as a dialog, which is in the tray for React.
      if (!isFromWithin(event)) {
        return;
      }
      isWithin.current = true;
      dialog.current = event.currentTarget.closest<HTMLElement>(
        '[role=dialog], [role=alertdialog]',
      );
      // From nowhere, it comes from a card just removed, or a press on the page's background: the
      // last place it was is still the one to go back to.
      const from = event.relatedTarget;
      if (from instanceof HTMLElement && !event.currentTarget.contains(from)) {
        cameFrom.current = from;
      }
    },
    onBlur: (event: FocusEvent<HTMLElement>) => {
      // A blur toward nothing may be the loss made good above, so it is kept.
      if (
        event.relatedTarget !== null &&
        !event.currentTarget.contains(event.relatedTarget)
      ) {
        isWithin.current = false;
      }
    },
  };
};
