import type { ReactNode } from 'react';

import { Page } from '@skonkwerks/patina';

import { Trail } from '../../layout/trail.js';
import { galleryGroups, type GalleryHref } from '../../lib/gallery.js';

/**
 * A page of the gallery: its trail back to every component, its group's title and description (as
 * the gallery lists them), and its examples.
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
      <div className='flex flex-col gap-10 pb-10'>{children}</div>
    </Page>
  );
};
