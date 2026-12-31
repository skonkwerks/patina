import { useState } from 'react';

import { Button, SelectionTray, Toggle } from '@skonkwerks/patina';

const photos = [
  { id: 'harbor', name: 'Harbor at noon', src: '/media/harbor.svg' },
  { id: 'dawn', name: 'Dawn over the ridge', src: '/media/dawn.svg' },
  { id: 'dunes', name: 'Dunes', src: '/media/dunes.svg' },
  { id: 'meadow', name: 'Meadow', src: '/media/meadow.svg' },
];
const MAX_COUNT = 3;

const CollapsedSelection = () => {
  const [selected, setSelected] = useState<readonly string[]>([
    'harbor',
    'dawn',
  ]);
  const [isExpanded, setIsExpanded] = useState(false);
  return (
    <div className='flex flex-col gap-4'>
      <div className='flex flex-wrap gap-2'>
        {photos.map(({ id, name }) => (
          <Toggle
            key={id}
            isSelected={selected.includes(id)}
            disabledReason={
              selected.length === MAX_COUNT && !selected.includes(id)
                ? `Select up to ${String(MAX_COUNT)} photos.`
                : undefined
            }
            onChange={(isSelected) =>
              setSelected(
                isSelected
                  ? [...selected, id]
                  : selected.filter((each) => each !== id),
              )
            }
          >
            {name}
          </Toggle>
        ))}
      </div>
      <SelectionTray
        title='Compare photos'
        maxCount={MAX_COUNT}
        items={selected
          .flatMap((id) => photos.filter((photo) => photo.id === id))
          .map(({ id, name, src }) => ({
            id,
            name,
            picture: (
              <img src={src} alt='' className='size-full object-cover' />
            ),
          }))}
        action={
          <Button
            size='sm'
            tone='primary'
            variant='solid'
            disabledReason={
              selected.length < 2 ? 'Select two photos or more.' : undefined
            }
          >
            Compare
          </Button>
        }
        onRemove={(id) => setSelected(selected.filter((each) => each !== id))}
        onClose={() => setSelected([])}
        isExpanded={isExpanded}
        onExpandedChange={setIsExpanded}
      />
    </div>
  );
};
CollapsedSelection.displayName = 'CollapsedSelection';

export default CollapsedSelection;
