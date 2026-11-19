import { useState } from 'react';

import { Button, Chip, Header } from '@skonkwerks/patina';

import ActivityHelp from './activityhelp.js';

/** A section's header with every part: its count, help, chip, description and action. */
const C = () => {
  const [pressed, setPressed] = useState(false);
  return (
    <div className='flex w-full flex-col gap-2'>
      <Header
        variant='section'
        level={3}
        title='Recent activity'
        count='(4)'
        description='Changes to the project this week'
        info={<ActivityHelp />}
        badges={<Chip tone='success'>Synced</Chip>}
        actions={
          <Button size='sm' onPress={() => setPressed(true)}>
            View all
          </Button>
        }
      />
      <p role='status' className='text-canvas-foreground-muted text-sm'>
        {pressed ? 'View all was pressed' : 'View all not pressed yet'}
      </p>
    </div>
  );
};
C.displayName = 'ActivityHeader';

export default C;
