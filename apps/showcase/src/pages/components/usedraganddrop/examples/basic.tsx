import { IconGripVertical } from '@tabler/icons-react';
import { useListData } from 'react-aria-components';

import {
  GridList,
  GridListRow,
  IconButton,
  useDragAndDrop,
} from '@skonkwerks/patina';

const steps = [
  { id: 'design', name: 'Design' },
  { id: 'build', name: 'Build' },
  { id: 'test', name: 'Test' },
  { id: 'release', name: 'Release' },
];

const ReorderableSteps = () => {
  const list = useListData({ initialItems: steps });
  const { dragAndDropHooks } = useDragAndDrop({
    getItems: (keys) =>
      [...keys].map((key) => ({
        'text/plain': list.getItem(key)?.name ?? '',
      })),
    onReorder: ({ keys, target }) => {
      if (target.dropPosition === 'before') {
        list.moveBefore(target.key, keys);
      } else {
        list.moveAfter(target.key, keys);
      }
    },
  });
  return (
    <GridList
      aria-label='Steps'
      className='w-full max-w-md'
      emptyState={{ title: 'No steps' }}
      items={list.items}
      dragAndDropHooks={dragAndDropHooks}
    >
      {(step) => (
        <GridListRow
          id={step.id}
          title={step.name}
          dragHandle={
            <IconButton slot='drag' size='sm' aria-label={`Move ${step.name}`}>
              <IconGripVertical aria-hidden />
            </IconButton>
          }
        />
      )}
    </GridList>
  );
};
ReorderableSteps.displayName = 'ReorderableSteps';

export default ReorderableSteps;
