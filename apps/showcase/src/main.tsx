import './index.css';

import { createRouter, RouterProvider } from '@tanstack/react-router';
import { StrictMode } from 'react';
import { RouterProvider as AriaRouterProvider } from 'react-aria-components';
import { createRoot } from 'react-dom/client';

import { I18nProvider } from '@skonkwerks/patina';

import { SITE_LOCALE } from './lib/locale.js';
import RouteErrorPage from './pages/routeerror/component.js';
import { routeTree } from './routes.gen.js';

const router = createRouter({
  routeTree,
  // No route has a loader: the site's data is part of its code, so what is preloaded is a route's code.
  defaultPreload: 'intent',
  scrollRestoration: true,
  // The shell's main area, the page's one scroller, starts each new page at the top, and Back
  // takes it to where it was; without it the main area kept the last page's position.
  scrollToTopSelectors: ['main'],
  // Every route gets an error boundary, so a failed page shows its error inside the shell.
  defaultErrorComponent: RouteErrorPage,
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('index.html has no #root element');
}
createRoot(rootElement).render(
  <StrictMode>
    <I18nProvider locale={SITE_LOCALE}>
      {/* Every React Aria href is an address already, its parameters filled in. */}
      <AriaRouterProvider
        navigate={(href, options) =>
          void router.navigate(
            href.startsWith('#')
              ? { ...options, to: '.', hash: href.slice(1) }
              : { ...options, href },
          )
        }
        useHref={(href) => href}
      >
        <RouterProvider router={router} />
      </AriaRouterProvider>
    </I18nProvider>
  </StrictMode>,
);
