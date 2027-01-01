import { IconCopy } from '@tabler/icons-react';

import { Button, Link } from '@skonkwerks/patina';

import { useCopy } from '../../../hooks/copy.js';
import type { ComponentDoc } from '../../../lib/docs/types.js';
import { reactAriaAddress } from '../../../lib/reactaria.js';

/** The page's Markdown, as the site serves it. It throws where the host answers with the app instead. */
const readMarkdown = async (address: string) => {
  const response = await fetch(address);
  const type = response.headers.get('Content-Type') ?? '';
  if (!response.ok || type.includes('text/html')) {
    throw new Error(`No Markdown at ${address}`);
  }
  return response.text();
};

/**
 * What else there is of the page: its Markdown, to copy for a language model or to open, the source,
 * and React Aria's own page for a component built on one of its.
 */
export const PageLinks = ({ doc }: { doc: ComponentDoc }) => {
  const address = `/components/${doc.slug}.md` as const;
  const reactAria = reactAriaAddress(doc);
  const { hasFailed, copy } = useCopy(
    () => readMarkdown(address),
    'Page copied as Markdown',
  );
  return (
    <div className='flex flex-col gap-2 text-sm'>
      <div className='flex flex-wrap items-center gap-x-5 gap-y-2'>
        <Button size='sm' onPress={copy}>
          <IconCopy aria-hidden className='size-4' />
          Copy for LLM
        </Button>
        <Link href={address} target='_blank'>
          View as Markdown
        </Link>
        <Link
          href={`https://github.com/skonkwerks/patina/tree/main/packages/patina/src/${doc.source}`}
          target='_blank'
        >
          View source
        </Link>
        {reactAria !== undefined && (
          <Link href={reactAria} target='_blank'>
            React Aria documentation
          </Link>
        )}
      </div>
      {hasFailed && (
        <p role='alert' className='text-error'>
          The page could not be copied. Open it as Markdown and copy it there.
        </p>
      )}
    </div>
  );
};
PageLinks.displayName = 'PageLinks';
