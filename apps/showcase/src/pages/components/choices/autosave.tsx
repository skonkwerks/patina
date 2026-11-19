import { useState } from 'react';

import { Switch } from '@skonkwerks/patina';

import { FIELD } from './options.js';

/** A switch takes effect the moment it is pressed; the line under it says what is on. */
const C = () => {
  const [isOn, setIsOn] = useState(true);
  return (
    <div className={`${FIELD} flex flex-col gap-2`}>
      <Switch
        isSelected={isOn}
        onChange={setIsOn}
        description='Keeps an unsent comment if the page closes.'
      >
        Save drafts automatically
      </Switch>
      <p role='status' className='text-surface-foreground-muted text-sm'>
        {isOn ? 'Drafts are saved automatically' : 'Drafts are saved by hand'}
      </p>
    </div>
  );
};
C.displayName = 'Autosave';

export default C;
