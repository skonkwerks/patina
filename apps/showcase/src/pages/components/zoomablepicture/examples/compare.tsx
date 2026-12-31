import { useState } from 'react';

import {
  ZoomablePicture,
  ZoomablePictureGroup,
  type ZoomablePictureView,
} from '@skonkwerks/patina';

const photos = [
  { id: 'dawn', title: 'Dawn over the ridge', src: '/media/dawn.svg' },
  { id: 'meadow', title: 'Meadow', src: '/media/meadow.svg' },
];

const PicturesCompared = () => {
  const [view, setView] = useState<ZoomablePictureView | null>(null);
  return (
    <ZoomablePictureGroup className='grid h-80 grid-cols-2 gap-2'>
      {photos.map((photo) => (
        <ZoomablePicture
          key={photo.id}
          src={photo.src}
          alt={photo.title}
          width={800}
          height={600}
          view={view}
          onViewChange={setView}
          viewKey={photo.id}
        />
      ))}
    </ZoomablePictureGroup>
  );
};
PicturesCompared.displayName = 'PicturesCompared';

export default PicturesCompared;
