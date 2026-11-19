import { IconGripVertical } from '@tabler/icons-react';
import { useState } from 'react';

import {
  GridList,
  GridListRow,
  IconButton,
  useDragAndDrop,
} from '@skonkwerks/patina';

import { type LaunchStep, launchSteps } from './data.js';
import { moveItems } from './reorder.js';

/** The site's own drag format for a launch step: its id. */
const STEP_DRAG_TYPE = 'application/vnd.patina.showcase.step';

/**
 * A list put in order by dragging its rows. The mouse drags a row from anywhere on it: React Aria
 * leaves the handle to the keyboard, where Right reaches a row's handle, Enter picks the row up,
 * the arrow keys choose where it goes, and Enter drops it, the focus staying on the moved row.
 */
const C = () => {
  const [steps, setSteps] = useState<readonly LaunchStep[]>(launchSteps);
  const { dragAndDropHooks } = useDragAndDrop({
    // The dragged steps travel as their ids, in the order the list shows them.
    getItems: (keys) =>
      steps
        .filter((step) => keys.has(step.id))
        .map((step) => ({ [STEP_DRAG_TYPE]: step.id })),
    // Only a step of this list is taken; any other drag is refused.
    acceptedDragTypes: [STEP_DRAG_TYPE],
    onReorder: (event) => {
      const { key, dropPosition } = event.target;
      if (dropPosition === 'before' || dropPosition === 'after') {
        setSteps((current) =>
          moveItems(current, event.keys, key, dropPosition),
        );
      }
    },
  });
  return (
    <div className='flex w-full flex-col gap-2'>
      <GridList
        aria-label='Launch steps in order'
        emptyState={{
          title: 'No steps yet',
          description: 'Steps added to the launch appear here.',
        }}
        items={steps}
        dragAndDropHooks={dragAndDropHooks}
      >
        {(step) => (
          <GridListRow
            id={step.id}
            title={step.name}
            dragHandle={
              <IconButton
                slot='drag'
                size='sm'
                aria-label={`Move ${step.name}`}
              >
                <IconGripVertical aria-hidden />
              </IconButton>
            }
          />
        )}
      </GridList>
      <p role='status' className='text-surface-foreground-muted text-sm'>
        {`Order: ${steps.map((step) => step.name).join(', ')}`}
      </p>
    </div>
  );
};
C.displayName = 'ReorderList';

export default C;
