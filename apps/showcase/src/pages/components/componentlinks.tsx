import { Link } from '@skonkwerks/patina';

import type { ComponentDoc } from '../../lib/docs/types.js';
import { SITE_LOCALE } from '../../lib/locale.js';

/** Components by title, in alphabetical order, each a link to its page. */
export const ComponentLinks = ({ docs }: { docs: readonly ComponentDoc[] }) => (
  <ul className='grid grid-cols-2 gap-x-6 gap-y-1 lg:grid-cols-3'>
    {[...docs]
      .sort((a, b) => a.title.localeCompare(b.title, SITE_LOCALE))
      .map(({ slug, title }) => (
        <li key={slug}>
          <Link
            href={`/components/${slug}`}
            className='text-canvas-foreground hover:text-canvas-foreground inline-block py-2 text-base font-medium no-underline hover:underline'
          >
            {title}
          </Link>
        </li>
      ))}
  </ul>
);
ComponentLinks.displayName = 'ComponentLinks';
