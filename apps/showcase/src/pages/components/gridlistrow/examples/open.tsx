import { useState } from 'react';

import { GridList, GridListRow, RowTile } from '@skonkwerks/patina';

const photos = [
  { id: 'dawn', title: 'Dawn', src: '/media/dawn.svg' },
  { id: 'dunes', title: 'Dunes', src: '/media/dunes.svg' },
];

const PhotoList = () => {
  const [opened, setOpened] = useState('none');
  return (
    <div className='flex flex-col gap-3'>
      <GridList
        aria-label='Photos'
        emptyState={{ title: 'No photos' }}
        onAction={(key) => setOpened(String(key))}
      >
        {photos.map(({ id, title, src }) => (
          <GridListRow
            key={id}
            id={id}
            title={title}
            media={
              <RowTile kind='picture'>
                <img src={src} alt='' className='h-full w-full object-cover' />
              </RowTile>
            }
            openAction={{
              label: `Open ${title}`,
              onPress: () => setOpened(id),
            }}
          />
        ))}
      </GridList>
      <p role='status' className='text-sm'>
        Opened: {opened}
      </p>
    </div>
  );
};
PhotoList.displayName = 'PhotoList';

export default PhotoList;
