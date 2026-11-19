import type { ReactNode } from 'react';

import { Header } from '@skonkwerks/patina';

const FRAME = 'flex flex-wrap items-start gap-4 rounded-lg border p-6';
// Components that stand on the page's background alone (a trail, tabs, disclosures, a section's
// header) keep the canvas colors wherever they are put, so they are framed on it.
const ON_CANVAS = 'border-canvas-border flex-col border-dashed';
const ON_SURFACE = 'bg-surface text-surface-foreground border-surface-border';

/**
 * One example on a gallery page: a section's header naming what it shows, an optional line saying
 * what to try, and the live components, on a surface or, with `isOnCanvas`, on the page's
 * background.
 */
export const Example = ({
  title,
  description,
  hint,
  isOnCanvas = false,
  children,
}: {
  title: string;
  /** A short phrase naming what the example shows, with no period. */
  description: string;
  /** A sentence on what to try, such as which key to press. */
  hint?: string;
  isOnCanvas?: boolean;
  children: ReactNode;
}) => (
  <section className='flex flex-col gap-3'>
    <Header variant='section' title={title} description={description} />
    {hint !== undefined && (
      <p className='text-canvas-foreground-muted text-sm'>{hint}</p>
    )}
    <div className={`${FRAME} ${isOnCanvas ? ON_CANVAS : ON_SURFACE}`}>
      {children}
    </div>
  </section>
);
