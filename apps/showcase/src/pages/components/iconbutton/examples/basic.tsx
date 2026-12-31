import { IconPencil, IconTrash } from '@tabler/icons-react';

import { IconButton } from '@skonkwerks/patina';

const IconButtons = () => (
  <div className='flex gap-2'>
    <IconButton aria-label='Edit' hasTooltip>
      <IconPencil aria-hidden />
    </IconButton>
    <IconButton aria-label='Delete' hasTooltip tone='destructive'>
      <IconTrash aria-hidden />
    </IconButton>
  </div>
);
IconButtons.displayName = 'IconButtons';

export default IconButtons;
