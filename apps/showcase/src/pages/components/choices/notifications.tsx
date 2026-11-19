import { useState } from 'react';

import { Checkbox, CheckboxGroup } from '@skonkwerks/patina';

import { channels, FIELD, namesOf } from './options.js';

/** A select-all over a group: checked, unchecked, or indeterminate when only some are checked. */
const C = () => {
  const [chosen, setChosen] = useState<string[]>(['email']);
  const all = channels.map(({ id }) => id);
  return (
    <div className={`${FIELD} flex flex-col gap-3`}>
      <Checkbox
        isSelected={chosen.length === all.length}
        isIndeterminate={chosen.length > 0 && chosen.length < all.length}
        onChange={(isSelected) => setChosen(isSelected ? all : [])}
      >
        All notifications
      </Checkbox>
      <CheckboxGroup
        label='Notify me by'
        description='Where alerts about your projects are sent.'
        value={chosen}
        onChange={setChosen}
      >
        {channels.map(({ id, name }) => (
          <Checkbox key={id} value={id}>
            {name}
          </Checkbox>
        ))}
      </CheckboxGroup>
      <p role='status' className='text-surface-foreground-muted text-sm'>
        {chosen.length === 0
          ? 'No channels chosen'
          : `Chosen: ${namesOf(channels, new Set(chosen)).join(', ')}`}
      </p>
    </div>
  );
};
C.displayName = 'Notifications';

export default C;
