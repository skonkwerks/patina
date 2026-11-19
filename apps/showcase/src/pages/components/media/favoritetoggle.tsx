import { IconHeart, IconHeartFilled } from '@tabler/icons-react';

import { IconToggle } from '@skonkwerks/patina';

import type { Picture } from './pictures.js';

/** A picture's favorite toggle, drawn for each slide in turn from the set of favorites. */
const C = ({
  picture,
  favorites,
  onFavoritesChange,
}: {
  picture: Picture;
  favorites: ReadonlySet<string>;
  onFavoritesChange: (favorites: ReadonlySet<string>) => void;
}) => (
  <IconToggle
    aria-label='Favorite'
    isSelected={favorites.has(picture.id)}
    onChange={(isSelected) => {
      const next = new Set(favorites);
      if (isSelected) {
        next.add(picture.id);
      } else {
        next.delete(picture.id);
      }
      onFavoritesChange(next);
    }}
  >
    {({ isSelected }) =>
      isSelected ? (
        <IconHeartFilled aria-hidden className='size-4' />
      ) : (
        <IconHeart aria-hidden className='size-4' />
      )
    }
  </IconToggle>
);

C.displayName = 'FavoriteToggle';
export default C;
