'use client';

import { useIsSSR } from 'react-aria';

/**
 * The key of a component whose first render depends on the person's own date, such as a calendar that
 * marks today. The server may be on another day, and React keeps the server's attributes when it
 * hydrates, so the wrong day would stay marked. The key changes once the page is hydrated, which
 * draws the component anew; in an app rendered in the browser alone it never changes.
 */
export const useHydrationKey = () => (useIsSSR() ? 'server' : 'browser');
