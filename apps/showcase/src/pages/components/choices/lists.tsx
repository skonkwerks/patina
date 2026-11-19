import { useState } from 'react';
import type { Key, Selection } from 'react-aria-components';

import { ListBox, ListBoxItem, Tag, TagGroup } from '@skonkwerks/patina';

import { FIELD, flavors, labels, type Option } from './options.js';

/** A list box on the page, choosing several, and tags that can be removed. */
const C = () => {
  const [chosen, setChosen] = useState<Selection>(() => new Set(['mint']));
  const [shown, setShown] = useState(labels);
  const count = chosen === 'all' ? flavors.length : chosen.size;
  return (
    <>
      <div className='flex flex-col gap-2'>
        <ListBox
          aria-label='Flavors'
          selectionMode='multiple'
          selectedKeys={chosen}
          onSelectionChange={setChosen}
          items={flavors}
          className='w-56'
        >
          {(item: Option) => (
            <ListBoxItem id={item.id}>{item.name}</ListBoxItem>
          )}
        </ListBox>
        <p role='status' className='text-surface-foreground-muted text-sm'>
          {count === 0
            ? 'No flavors chosen'
            : `Flavors chosen: ${String(count)}`}
        </p>
      </div>
      <div className={FIELD}>
        <TagGroup
          label='Labels'
          emptyLabel='No labels left.'
          items={shown}
          onRemove={(keys: Set<Key>) =>
            setShown((current) =>
              current.filter((label) => !keys.has(label.id)),
            )
          }
        >
          {(item: Option) => <Tag id={item.id}>{item.name}</Tag>}
        </TagGroup>
      </div>
    </>
  );
};
C.displayName = 'Lists';

export default C;
