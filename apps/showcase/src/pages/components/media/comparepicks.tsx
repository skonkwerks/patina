import { IconCheck, IconPlus } from '@tabler/icons-react';

import { IconToggle } from '@skonkwerks/patina';

import { useCompare } from './comparehook.js';
import { MAX_COMPARED } from './comparemax.js';
import { pictures } from './pictures.js';
import Thumbnail from './thumbnail.js';

/** Pictures to pick from; the picked ones stand in the tray under every page (`CompareTray`, the shell's `tray`). */
const C = () => {
  const { picked, isFull, pick, remove } = useCompare();
  return (
    <ul className='flex flex-wrap gap-4'>
      {pictures.map((picture) => {
        const isPicked = picked.some(({ id }) => id === picture.id);
        return (
          <li key={picture.id} className='flex w-32 flex-col gap-1'>
            <div className='size-32 overflow-hidden rounded-md'>
              <Thumbnail picture={picture} />
            </div>
            <div className='flex items-center justify-between gap-1'>
              <span className='truncate text-xs'>{picture.title}</span>
              <IconToggle
                size='sm'
                aria-label={`Compare ${picture.title}`}
                hasTooltip
                isSelected={isPicked}
                disabledReason={
                  isFull && !isPicked
                    ? `${String(MAX_COMPARED)} pictures are picked, the most there can be.`
                    : undefined
                }
                onChange={(isSelected) => {
                  if (isSelected) {
                    pick(picture);
                  } else {
                    remove(picture.id);
                  }
                }}
              >
                {({ isSelected }) =>
                  isSelected ? (
                    <IconCheck aria-hidden className='size-4' />
                  ) : (
                    <IconPlus aria-hidden className='size-4' />
                  )
                }
              </IconToggle>
            </div>
          </li>
        );
      })}
    </ul>
  );
};

C.displayName = 'ComparePicks';
export default C;
