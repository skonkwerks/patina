import { IconHeart, IconHeartFilled } from '@tabler/icons-react';

import { IconToggle } from '@skonkwerks/patina';

const FavoriteToggle = () => (
  <IconToggle aria-label='Favorite' hasTooltip>
    {({ isSelected }) =>
      isSelected ? <IconHeartFilled aria-hidden /> : <IconHeart aria-hidden />
    }
  </IconToggle>
);
FavoriteToggle.displayName = 'FavoriteToggle';

export default FavoriteToggle;
