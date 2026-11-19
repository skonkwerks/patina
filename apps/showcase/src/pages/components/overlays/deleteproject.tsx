import { useState } from 'react';

import {
  AlertDialog,
  Button,
  DialogTrigger,
  showToast,
} from '@skonkwerks/patina';

import { WRITE_MS } from './writetime.js';

/**
 * Delete and its confirmation. Yes starts a write that answers after a moment; the dialog holds
 * while it runs, then closes, and a toast says it is done. Delete stays, so the focus returns to it.
 */
const C = () => {
  const [isPending, setIsPending] = useState(false);
  const [isDeleted, setIsDeleted] = useState(false);
  return (
    <div className='flex flex-col items-start gap-2'>
      <DialogTrigger>
        <Button tone='destructive'>Delete</Button>
        <AlertDialog
          title='Apollo'
          closeLabel='Close'
          cancelLabel='Cancel'
          actionLabel='Yes'
          tone='destructive'
          isPending={isPending}
          onAction={(close) => {
            setIsPending(true);
            setTimeout(() => {
              setIsPending(false);
              setIsDeleted(true);
              close();
              showToast({ title: 'Apollo deleted', tone: 'success' });
            }, WRITE_MS);
          }}
        >
          Are you sure you want to delete this project?
        </AlertDialog>
      </DialogTrigger>
      <p role='status' className='text-surface-foreground-muted text-sm'>
        {isDeleted ? 'Apollo was deleted' : 'Apollo is there'}
      </p>
    </div>
  );
};

C.displayName = 'DeleteProject';
export default C;
