import { IconGridDots } from '@tabler/icons-react';
import { useState } from 'react';

import { IconToggle, ZoomablePicture } from '@skonkwerks/patina';

const PictureWithGrid = () => {
  const [hasGrid, setHasGrid] = useState(false);
  return (
    <div className='h-80'>
      <ZoomablePicture
        src='/media/harbor.svg'
        alt='Harbor at noon'
        width={1600}
        height={900}
        actions={
          <IconToggle
            size='sm'
            aria-label='Show grid'
            hasTooltip
            isSelected={hasGrid}
            onChange={setHasGrid}
          >
            {({ isSelected }) => (
              <IconGridDots
                aria-hidden
                className={`size-4 ${isSelected ? 'text-primary' : ''}`}
              />
            )}
          </IconToggle>
        }
      >
        {hasGrid && (
          <div
            aria-hidden
            className='divide-primary pointer-events-none absolute inset-0 grid grid-cols-3 divide-x'
          >
            <span />
            <span />
            <span />
          </div>
        )}
      </ZoomablePicture>
    </div>
  );
};
PictureWithGrid.displayName = 'PictureWithGrid';

export default PictureWithGrid;
