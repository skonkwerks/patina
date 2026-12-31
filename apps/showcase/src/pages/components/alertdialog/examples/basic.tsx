import { useState } from 'react';

import { AlertDialog, Button, DialogTrigger } from '@skonkwerks/patina';

const DeleteDraft = () => {
  const [status, setStatus] = useState('Draft saved');
  return (
    <div className='flex flex-col items-start gap-3'>
      <DialogTrigger>
        <Button>Clear draft</Button>
        <AlertDialog
          title='Draft'
          closeLabel='Close'
          tone='destructive'
          actionLabel='Clear'
          cancelLabel='Cancel'
          onAction={(close) => {
            setStatus('Draft cleared');
            close();
          }}
        >
          Clear the content of this draft?
        </AlertDialog>
      </DialogTrigger>
      <p role='status' className='text-sm'>
        {status}
      </p>
    </div>
  );
};
DeleteDraft.displayName = 'DeleteDraft';

export default DeleteDraft;
