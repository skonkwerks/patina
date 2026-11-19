import { useState } from 'react';

import { Button, Dialog, DialogModal, DialogTrigger } from '@skonkwerks/patina';

import ImportForm from './importform.js';

/** A dialog of steps that imports rows, and a line saying what was imported. */
const C = () => {
  const [imported, setImported] = useState<string>();
  return (
    <div className='flex flex-col items-start gap-2'>
      <DialogTrigger>
        <Button variant='solid' tone='primary'>
          Import
        </Button>
        <DialogModal className='max-w-xl'>
          <Dialog title='Import rows' closeLabel='Close'>
            <ImportForm onImport={setImported} />
          </Dialog>
        </DialogModal>
      </DialogTrigger>
      <p role='status' className='text-surface-foreground-muted text-sm'>
        {imported === undefined
          ? 'Nothing imported yet'
          : `Imported as ${imported}`}
      </p>
    </div>
  );
};

C.displayName = 'ImportDialog';
export default C;
