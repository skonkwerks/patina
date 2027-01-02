import type { NavigateOptions, ToOptions } from '@tanstack/react-router';

import type { ComponentSlug } from './lib/docs/types.js';
import type { GuideSlug } from './lib/guides/types.js';

/** A route's address with its parameters filled in: `/projects/$projectId` gives `/projects/${string}`. */
type Filled<Path extends string> =
  Path extends `${infer Head}$${string}/${infer Tail}`
    ? `${Head}${string}/${Filled<Tail>}`
    : Path extends `${infer Head}$${string}`
      ? `${Head}${string}`
      : Path;

// React Aria links take the router's typed destinations, as routes or as addresses with their
// parameters filled in, because React Aria hands the router the address alone. A link to an address
// with no route of its shape fails the type check. A link to another site is a full `https:`
// address, which React Aria leaves to the browser, and one to a part of the same page is its `#id`. A page in Markdown is a file of the
// site, so its link opens a tab of its own.
declare module 'react-aria-components' {
  interface RouterConfig {
    href:
      | Filled<Exclude<ToOptions['to'], undefined>>
      | `#${string}`
      | `/components/${ComponentSlug}.md`
      | `/${GuideSlug}.md`
      | `/components/${ComponentSlug}#${string}`
      | `https://${string}`;
    routerOptions: Omit<NavigateOptions, keyof ToOptions>;
  }
}
