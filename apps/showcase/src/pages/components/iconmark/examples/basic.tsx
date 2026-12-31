import { IconStar } from '@tabler/icons-react';

import { IconMark } from '@skonkwerks/patina';

const FavoritePhoto = () => (
  <p className='flex items-center gap-1 text-sm'>
    Dawn
    <IconMark aria-label='Favorite'>
      <IconStar aria-hidden />
    </IconMark>
  </p>
);
FavoritePhoto.displayName = 'FavoritePhoto';

export default FavoritePhoto;
