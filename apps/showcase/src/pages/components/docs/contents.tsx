import { Link } from '@skonkwerks/patina';

import { sectionId } from '../../../lib/gallery.js';

/** One entry of a page's contents, with the parts under it. */
export type ContentsEntry = Readonly<{
  title: string;
  parts?: readonly Readonly<{ title: string }>[];
}>;

const LINK =
  'text-canvas-foreground-muted hover:text-canvas-foreground no-underline';

/** What is on the page, each a link to it, beside the page while it scrolls where there is room. */
export const Contents = ({
  entries,
}: {
  entries: readonly ContentsEntry[];
}) => (
  <nav aria-labelledby='contents' className='flex flex-col gap-3 text-sm'>
    <h2 id='contents' className='text-canvas-foreground font-semibold'>
      On this page
    </h2>
    <ul className='flex flex-col gap-2'>
      {entries.map(({ title, parts = [] }) => (
        <li key={title} className='flex flex-col gap-2'>
          <Link href={`#${sectionId(title)}`} className={LINK}>
            {title}
          </Link>
          {parts.length > 0 && (
            <ul className='border-canvas-border flex flex-col gap-2 border-s ps-3'>
              {parts.map((part) => (
                <li key={part.title}>
                  <Link href={`#${sectionId(part.title)}`} className={LINK}>
                    {part.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  </nav>
);
Contents.displayName = 'Contents';
