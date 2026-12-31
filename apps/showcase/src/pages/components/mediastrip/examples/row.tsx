import { MediaStrip, MediaStripItem } from '@skonkwerks/patina';

const photos = [
  { id: 'dawn', title: 'Dawn', src: '/media/dawn.svg' },
  { id: 'dunes', title: 'Dunes', src: '/media/dunes.svg' },
  { id: 'forest', title: 'Forest', src: '/media/forest.svg' },
  { id: 'harbor', title: 'Harbor', src: '/media/harbor.svg' },
];

const PhotoRow = () => (
  <MediaStrip
    aria-label='Photos to export'
    emptyState={{ title: 'No photos' }}
    orientation='horizontal'
    tileWidth={160}
    selectionMode='multiple'
    defaultSelectedKeys={['dawn']}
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
);
PhotoRow.displayName = 'PhotoRow';

export default PhotoRow;
