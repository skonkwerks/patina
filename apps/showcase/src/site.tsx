import { RouterProvider } from '@tanstack/react-router';
import { RouterProvider as AriaRouterProvider } from 'react-aria-components';

import { I18nProvider } from '@skonkwerks/patina';

import { SITE_LOCALE } from './lib/locale.js';
import type { SiteRouter } from './router.js';

/** The whole site: the page at the router's address, inside the shell. */
export const Site = ({ router }: { router: SiteRouter }) => (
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
);
Site.displayName = 'Site';
