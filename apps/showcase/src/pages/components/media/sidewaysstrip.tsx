import { useRef } from 'react';

import { MediaStrip, MediaStripItem, PanScroll } from '@skonkwerks/patina';

import { pictures } from './pictures.js';
import Thumbnail from './thumbnail.js';

/** One row of compact tiles that scrolls sideways, which the mouse can drag. */
const C = () => {
  const strip = useRef<HTMLDivElement>(null);
  return (
    <PanScroll target={strip} className='w-full max-w-2xl'>
      <MediaStrip
        ref={strip}
        aria-label='Pictures in a row'
        orientation='horizontal'
        selectionMode='single'
        tileWidth={128}
        emptyState={{ title: 'No pictures yet' }}
      >
        {[...pictures, ...pictures].map((picture, index) => (
          <MediaStripItem
            key={`${picture.id}-${String(index)}`}
            id={`${picture.id}-${String(index)}`}
            title={picture.title}
            isCompact
            media={<Thumbnail picture={picture} />}
          />
        ))}
      </MediaStrip>
    </PanScroll>
  );
};

C.displayName = 'SidewaysStrip';
export default C;
