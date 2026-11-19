import { useRouter } from '@tanstack/react-router';
import { useEffect } from 'react';

import { focusPageHeading } from '@skonkwerks/patina';

/**
 * Keeps the focus from falling to the document when the visitor moves to another page. A link that
 * is followed goes with the page it stood on, and the focus with it; once the new page has rendered,
 * its heading takes the focus, as it does for any control that goes. Where the focus is still on
 * something, such as the sidebar's link, which stays, it is left there. The first page the visitor
 * opens moves no focus, and neither does a change that stays on the page, such as a tab's.
 */
export const useFocusAfterNavigation = () => {
  const router = useRouter();
  useEffect(
    () =>
      router.subscribe('onRendered', (event) => {
        if (event.fromLocation === undefined || !event.pathChanged) {
          return;
        }
        const focused = document.activeElement;
        if (focused === null || focused === document.body) {
          focusPageHeading();
        }
      }),
    [router],
  );
};
