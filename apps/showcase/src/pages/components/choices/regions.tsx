import { useState } from 'react';
import type { Key } from 'react-aria-components';

import { ComboBox, ListBoxItem, Select } from '@skonkwerks/patina';

import { FIELD, regions } from './options.js';

/** A region's name, or that none is chosen yet. */
const nameOf = (key: Key | null) =>
  regions.find((region) => region.id === key)?.name ?? 'nothing yet';

/** A select and a combo box over the same regions, each saying what was chosen. */
const C = () => {
  const [selected, setSelected] = useState<Key | null>('eu-central');
  const [typed, setTyped] = useState<Key | null>(null);
  return (
    <>
      <div className={`${FIELD} flex flex-col gap-2`}>
        <Select
          label='Region'
          description='Where your data is stored.'
          items={regions}
          value={selected}
          onChange={setSelected}
        >
          {(item) => <ListBoxItem id={item.id}>{item.name}</ListBoxItem>}
        </Select>
        <p role='status' className='text-surface-foreground-muted text-sm'>
          Chosen: {nameOf(selected)}
        </p>
      </div>
      <div className={`${FIELD} flex flex-col gap-2`}>
        <ComboBox
          label='Backup region'
          description='Used while the main region is down.'
          noMatchesLabel='No regions match'
          defaultItems={regions}
          value={typed}
          onChange={setTyped}
        >
          {(item) => <ListBoxItem id={item.id}>{item.name}</ListBoxItem>}
        </ComboBox>
        <p role='status' className='text-surface-foreground-muted text-sm'>
          Chosen: {nameOf(typed)}
        </p>
      </div>
    </>
  );
};
C.displayName = 'Regions';

export default C;
