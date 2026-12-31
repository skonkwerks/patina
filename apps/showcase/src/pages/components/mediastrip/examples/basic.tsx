import { useState } from 'react';

import { MediaStrip, MediaStripItem } from '@skonkwerks/patina';

const photos = [
  { id: 'dawn', title: 'Dawn', src: '/media/dawn.svg' },
  { id: 'dunes', title: 'Dunes', src: '/media/dunes.svg' },
  { id: 'forest', title: 'Forest', src: '/media/forest.svg' },
  { id: 'harbor', title: 'Harbor', src: '/media/harbor.svg' },
];

const PhotoGrid = () => {
  const [opened, setOpened] = useState('none');
  return (
    <div className='flex flex-col gap-3'>
      <MediaStrip
        aria-label='Photos'
        emptyState={{ title: 'No photos' }}
        onAction={(key) => setOpened(String(key))}
      >
        {photos.map(({ id, title, src }) => (
          <MediaStripItem
            key={id}
            id={id}
            title={title}
            media={<img src={src} alt='' className='size-full object-cover' />}
          />
        ))}
      </MediaStrip>
      <p role='status' className='text-sm'>
        Opened: {opened}
      </p>
    </div>
  );
};
PhotoGrid.displayName = 'PhotoGrid';

export default PhotoGrid;
