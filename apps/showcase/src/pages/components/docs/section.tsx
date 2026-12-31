import type { ReactNode } from 'react';

import { Header } from '@skonkwerks/patina';

import { sectionId } from '../../../lib/gallery.js';

/** A part of a component's page, with the id the contents link to. */
export const Section = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => (
  <section id={sectionId(title)} className='flex scroll-mt-6 flex-col gap-6'>
    <Header variant='section' title={title} />
    {children}
  </section>
);
Section.displayName = 'Section';

/** A part of a section, named under it. */
export const Subsection = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => (
  <section id={sectionId(title)} className='flex scroll-mt-6 flex-col gap-3'>
    <h3 className='text-canvas-foreground text-base font-semibold'>{title}</h3>
    {children}
  </section>
);
Subsection.displayName = 'Subsection';
