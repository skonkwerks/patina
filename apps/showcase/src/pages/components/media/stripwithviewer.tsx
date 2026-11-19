import { IconStar } from '@tabler/icons-react';
import { useState } from 'react';
import type { Key } from 'react-aria-components';

import {
  ImageOverlay,
  InlineMetadata,
  MediaStrip,
  MediaStripItem,
  MediaViewerDialog,
} from '@skonkwerks/patina';

import KindMark from './kindmark.js';
import { carouselText, pictures } from './pictures.js';
import Slide from './slide.js';
import Thumbnail from './thumbnail.js';

/**
 * A strip of tiles that wrap; a tile's action (a click, a tap, or Enter, since the strip holds no
 * selection) opens it in the viewer's dialog, and closing the dialog gives the focus back to the
 * tile. The star over a tile marks a favorite.
 */
const C = () => {
  const [openedId, setOpenedId] = useState<Key>();
  return (
    <div className='w-full'>
      <MediaStrip
        selectionMode='single'
        selectionBehavior='replace'
        aria-label='Pictures'
        emptyState={{
          title: 'No pictures yet',
          description: 'Pictures you add appear here.',
        }}
        onAction={setOpenedId}
      >
        {pictures.map((picture) => (
          <MediaStripItem
            key={picture.id}
            id={picture.id}
            title={picture.title}
            media={
              <div className='relative size-full'>
                <Thumbnail picture={picture} />
                {picture.id === 'harbor' && (
                  <ImageOverlay
                    aria-label='Favorite'
                    className='absolute top-2 right-2'
                  >
                    <IconStar aria-hidden />
                  </ImageOverlay>
                )}
              </div>
            }
            endContent={<KindMark picture={picture} />}
            description={
              <InlineMetadata items={[{ id: 'size', value: picture.size }]} />
            }
          />
        ))}
      </MediaStrip>
      <MediaViewerDialog
        {...carouselText}
        items={pictures}
        defaultCurrentId={openedId}
        isOpen={openedId !== undefined}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setOpenedId(undefined);
          }
        }}
        title='Pictures'
        closeLabel='Close'
        fullScreenLabel='Full screen'
        shape={{ width: 4, height: 3 }}
        renderSlide={(picture) => <Slide picture={picture} />}
        renderCaption={(picture) => picture.title}
        renderDetails={(picture) => <p>{picture.details}</p>}
      />
    </div>
  );
};

C.displayName = 'StripWithViewer';
export default C;
