import { IconVideo } from '@tabler/icons-react';

import { ImageOverlay } from '@skonkwerks/patina';

const VideoThumbnail = () => (
  <div className='relative w-48'>
    <img src='/media/harbor.svg' alt='Harbor' className='rounded-md' />
    <ImageOverlay aria-label='Video' className='absolute top-2 right-2'>
      <IconVideo aria-hidden />
    </ImageOverlay>
  </div>
);
VideoThumbnail.displayName = 'VideoThumbnail';

export default VideoThumbnail;
