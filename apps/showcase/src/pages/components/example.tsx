import { IconBook } from '@tabler/icons-react';
import type { ReactNode } from 'react';

import {
  Header,
  LinkButton,
  Tooltip,
  TooltipTrigger,
} from '@skonkwerks/patina';

import { componentDocs } from '../../lib/docs/registry.js';
import type { ComponentSlug } from '../../lib/docs/types.js';
import { sectionId } from '../../lib/gallery.js';

const FRAME = 'flex flex-wrap items-start gap-4 rounded-lg border p-6';
// Components that stand on the page's background alone (a trail, tabs, disclosures, a section's
// header) keep the canvas colors wherever they are put, so they are framed on it.
const ON_CANVAS = 'border-canvas-border flex-col border-dashed';
const ON_SURFACE = 'bg-surface text-surface-foreground border-surface-border';

/**
 * One example on a gallery page: a section's header naming what it shows, an optional line saying
 * what to try, and the live components, on a surface or, with `isOnCanvas`, on the page's
 * background. The section's id comes from its title, so the site's search links to it.
 */
export const Example = ({
  title,
  description,
  hint,
  docs,
  isOnCanvas = false,
  children,
}: {
  title: string;
  /** A short phrase naming what the example shows, with no period. */
  description: string;
  /** A sentence on what to try, such as which key to press. */
  hint?: string;
  /** The component whose own page has the rest, linked beside the title. */
  docs?: ComponentSlug;
  isOnCanvas?: boolean;
  children: ReactNode;
}) => {
  const documentation = `${componentDocs.find(({ slug }) => slug === docs)?.title ?? ''} documentation`;
  return (
    <section id={sectionId(title)} className='flex scroll-mt-6 flex-col gap-3'>
      <Header
        variant='section'
        title={title}
        description={description}
        actions={
          docs !== undefined && (
            <TooltipTrigger>
              <LinkButton
                size='sm'
                variant='ghost'
                aria-label={documentation}
                href={`/components/${docs}`}
                className='w-7 px-0'
              >
                <IconBook aria-hidden className='size-4' />
              </LinkButton>
              <Tooltip>{documentation}</Tooltip>
            </TooltipTrigger>
          )
        }
      />
      {hint !== undefined && (
        <p className='text-canvas-foreground-muted text-sm'>{hint}</p>
      )}
      <div className={`${FRAME} ${isOnCanvas ? ON_CANVAS : ON_SURFACE}`}>
        {children}
      </div>
    </section>
  );
};
