import { Fragment } from 'react';

import { Link } from '@skonkwerks/patina';

import { inlineParts } from '../../../lib/docs/inline.js';

/** A documentation text as it is read: its code in the code font, its links as links. */
export const InlineText = ({ text }: { text: string }) =>
  inlineParts(text).map((part, at) => {
    // The pieces of a fixed text never move, so a piece's place is its key.
    const key = `${String(at)} ${part.text}`;
    if (part.kind === 'link') {
      return (
        <Link key={key} href={part.href}>
          {part.text}
        </Link>
      );
    }
    return part.kind === 'code' ? (
      <code
        key={key}
        className='bg-neutral/60 rounded px-1 py-0.5 font-mono text-[0.9em] break-words'
      >
        {part.text}
      </code>
    ) : (
      <Fragment key={key}>{part.text}</Fragment>
    );
  });
InlineText.displayName = 'InlineText';
