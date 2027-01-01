import { createRouter, type RouterHistory } from '@tanstack/react-router';

import RouteErrorPage from './pages/routeerror/component.js';
import { routeTree } from './routes.gen.js';

/** The site's router: on the browser's address, or on `history` when a page is rendered in the build. */
export const createSiteRouter = (history?: RouterHistory) =>
  createRouter({
    routeTree,
    ...(history === undefined ? undefined : { history }),
    // No route has a loader: the site's data is part of its code, so what is preloaded is a route's code.
    defaultPreload: 'intent',
    scrollRestoration: true,
    // The shell's main area, the page's one scroller, starts each new page at the top, and Back
    // takes it to where it was; without it the main area kept the last page's position.
    scrollToTopSelectors: ['main'],
    // Every route gets an error boundary, so a failed page shows its error inside the shell.
    defaultErrorComponent: RouteErrorPage,
  });

export type SiteRouter = ReturnType<typeof createSiteRouter>;

declare module '@tanstack/react-router' {
  interface Register {
    router: SiteRouter;
  }
}
