import type { ReactNode } from 'react';

import { Header, Page } from '@skonkwerks/patina';

import { Trail } from '../../layout/trail.js';
import { componentDocs } from '../../lib/docs/registry.js';
import { galleryGroups, type GalleryHref } from '../../lib/gallery.js';
import { ComponentLinks } from './componentlinks.js';

/**
 * A page of the gallery: its trail back to every component, its group's title and description (as
 * the gallery lists them), its components, each a link to its own page, and its examples.
 */
export const GalleryPage = ({
  group,
  children,
}: {
  group: GalleryHref;
  children: ReactNode;
}) => {
  const { title, description } =
    galleryGroups.find((candidate) => candidate.href === group) ??
    galleryGroups[0];
  return (
    <Page
      breadcrumbs={
        <Trail
          crumbs={[
            { label: 'Components', href: '/components' },
            { label: title },
          ]}
        />
      }
      title={title}
      description={description}
    >
      <div className='flex flex-col gap-10 pb-10'>
        <section className='flex flex-col gap-3'>
          <Header
            variant='section'
            title={group === '/components/hooks' ? 'Hooks' : 'Components'}
            description='Examples and API reference for each'
          />
          <ComponentLinks
            docs={componentDocs.filter((doc) => doc.group === group)}
          />
        </section>
        {children}
      </div>
    </Page>
  );
};
