import { useRef } from 'react';

import { MediaStrip, MediaStripItem, PanScroll } from '@skonkwerks/patina';

const photos = ['dawn', 'dunes', 'forest', 'harbor', 'meadow', 'night'].map(
  (name) => ({
    id: name,
    title: `${name.charAt(0).toUpperCase()}${name.slice(1)}`,
    src: `/media/${name}.svg`,
  }),
);

const PhotoTimeline = () => {
  const strip = useRef<HTMLDivElement>(null);
  return (
    <PanScroll target={strip}>
      <MediaStrip
        ref={strip}
        aria-label='Photos'
        emptyState={{ title: 'No photos' }}
        orientation='horizontal'
        tileWidth={220}
      >
        {photos.map(({ id, title, src }) => (
          <MediaStripItem
            key={id}
            id={id}
            title={title}
            media={
              <img
                src={src}
                alt=''
                draggable={false}
                className='size-full object-cover'
              />
            }
          />
        ))}
      </MediaStrip>
    </PanScroll>
  );
};
PhotoTimeline.displayName = 'PhotoTimeline';

export default PhotoTimeline;
