import { useState } from 'react';

import {
  Button,
  Confirmation,
  Dialog,
  DialogModal,
  DialogTrigger,
} from '@skonkwerks/patina';

import { WRITE_MS } from './writetime.js';

/**
 * A dialog that goes on after the person confirms: the confirmation piece in a dialog of its own,
 * then the new key where the question stood. Yes, which held the focus, goes with the question, so
 * Done takes the focus as it arrives: the place the person was, in the dialog's action row.
 */
const C = () => {
  const [isPending, setIsPending] = useState(false);
  const [newKey, setNewKey] = useState<string>();
  return (
    <DialogTrigger onOpenChange={() => setNewKey(undefined)}>
      <Button tone='destructive'>Replace key</Button>
      <DialogModal isDismissDisabled={isPending}>
        <Dialog title='Deploy key' closeLabel='Close'>
          {newKey === undefined ? (
            <Confirmation
              cancelLabel='Cancel'
              actionLabel='Yes'
              tone='destructive'
              onAction={() => {
                setIsPending(true);
                setTimeout(() => {
                  setIsPending(false);
                  setNewKey('dk_live_7Hq2Xa9');
                }, WRITE_MS);
              }}
            >
              Are you sure you want to replace this key?
            </Confirmation>
          ) : (
            <>
              <p className='text-overlay-foreground text-sm'>
                The new key: <code className='font-mono'>{newKey}</code>
              </p>
              <div className='flex justify-end'>
                <Button variant='solid' tone='primary' slot='close' autoFocus>
                  Done
                </Button>
              </div>
            </>
          )}
        </Dialog>
      </DialogModal>
    </DialogTrigger>
  );
};

C.displayName = 'ReplaceKey';
export default C;
