import { useState } from 'react';

import { Button, Dialog, DialogModal, DialogTrigger } from '@skonkwerks/patina';

import RenameForm from './renameform.js';

/** A dialog that renames a project, and a line saying the name it was given. */
const C = () => {
  const [name, setName] = useState('Apollo');
  return (
    <div className='flex flex-col items-start gap-2'>
      <DialogTrigger>
        <Button variant='solid' tone='primary'>
          Rename
        </Button>
        <DialogModal>
          <Dialog title='Rename project' closeLabel='Close'>
            <RenameForm name={name} onRename={setName} />
          </Dialog>
        </DialogModal>
      </DialogTrigger>
      <p role='status' className='text-surface-foreground-muted text-sm'>
        The project is called {name}
      </p>
    </div>
  );
};

C.displayName = 'RenameDialog';
export default C;
