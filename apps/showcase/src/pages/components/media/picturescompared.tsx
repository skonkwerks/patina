import { IconArrowsMove } from '@tabler/icons-react';
import { useState } from 'react';

import {
  IconToggle,
  ZoomablePicture,
  ZoomablePictureGroup,
  type ZoomablePictureView,
} from '@skonkwerks/patina';

import type { Picture } from './pictures.js';

/** A picture's own size in pixels, from the words that say it. */
const sizeOf = (size: string) => {
  const [width = 1, height = 1] = size.split(' × ').map(Number);
  return { width, height };
};

/**
 * Pictures side by side that pan and zoom as one under one set of controls. One of them can be
 * moved on its own to line it up with the others: with Shift held, or while its toggle is on.
 */
const C = ({ pictures }: { pictures: readonly Picture[] }) => {
  const [view, setView] = useState<ZoomablePictureView | null>(null);
  const [movedAlone, setMovedAlone] = useState<string>();
  // One function for them all: it is how the group knows that they share the view.
  const onViewChange = (next: ZoomablePictureView | null) => {
    setView(next);
    if (next === null) {
      setMovedAlone(undefined);
    }
  };
  return (
    <ZoomablePictureGroup className='grid h-[65vh] w-full auto-rows-fr grid-cols-2 gap-2'>
      {pictures.map((picture) => (
        <div key={picture.id} className='flex min-h-0 min-w-0 flex-col gap-1'>
          <div className='flex items-center justify-between gap-2'>
            <span className='truncate text-xs'>{picture.title}</span>
            <IconToggle
              size='sm'
              aria-label={`Move ${picture.title} on its own`}
              hasTooltip
              isSelected={movedAlone === picture.id}
              disabledReason={
                view === null ? 'Zoom in to move one on its own.' : undefined
              }
              onChange={(isSelected) =>
                setMovedAlone(isSelected ? picture.id : undefined)
              }
            >
              {({ isSelected }) => (
                <IconArrowsMove
                  aria-hidden
                  className={`size-4 ${isSelected ? 'text-primary' : ''}`}
                />
              )}
            </IconToggle>
          </div>
          <div className='min-h-0 flex-1'>
            <ZoomablePicture
              src={picture.src}
              alt={picture.title}
              {...sizeOf(picture.size)}
              view={view}
              viewKey={picture.id}
              isMovedAlone={movedAlone === picture.id}
              onViewChange={onViewChange}
            />
          </div>
        </div>
      ))}
    </ZoomablePictureGroup>
  );
};

C.displayName = 'PicturesCompared';
export default C;
