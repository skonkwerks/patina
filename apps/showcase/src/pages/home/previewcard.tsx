import { IconArrowRight } from '@tabler/icons-react';
import type { ReactNode } from 'react';

import { Link } from '@skonkwerks/patina';

import type { GalleryHref } from '../../lib/gallery.js';

/** One panel of the live preview: its name, the components, and a link to their gallery page. */
const C = ({
  title,
  href,
  linkLabel,
  children,
}: {
  title: string;
  href: GalleryHref;
  /** The link's words, naming the gallery page, such as "More actions". */
  linkLabel: string;
  children: ReactNode;
}) => (
  <div className='bg-surface text-surface-foreground border-surface-border flex flex-col gap-4 rounded-xl border p-5'>
    <h3 className='text-sm font-semibold'>{title}</h3>
    <div className='flex flex-1 flex-col justify-center gap-3'>{children}</div>
    <Link href={href} className='flex items-center gap-1 self-start text-sm'>
      {linkLabel}
      <IconArrowRight aria-hidden className='size-4' />
    </Link>
  </div>
);
C.displayName = 'PreviewCard';

export default C;
