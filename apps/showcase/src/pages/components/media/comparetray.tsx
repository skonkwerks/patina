import { useState } from 'react';

import { Button, Dialog, DialogModal, SelectionTray } from '@skonkwerks/patina';

import { useCompare } from './comparehook.js';
import { MAX_COMPARED } from './comparemax.js';
import PicturesCompared from './picturescompared.js';
import Thumbnail from './thumbnail.js';

/**
 * The pictures picked to compare, under every page: the site's `AppShell` has it as its `tray`, and
 * `CompareProvider` around that shell holds what was picked. With it, the dialog that shows them side by side.
 */
export const CompareTray = () => {
  const { picked, remove, clear } = useCompare();
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <SelectionTray
        title='Compare pictures'
        maxCount={MAX_COMPARED}
        items={picked.map((picture) => ({
          id: picture.id,
          name: picture.title,
          picture: <Thumbnail picture={picture} />,
        }))}
        action={
          <Button
            size='sm'
            variant='solid'
            tone='primary'
            disabledReason={
              picked.length < 2 ? 'Pick two pictures or more.' : undefined
            }
            onPress={() => {
              setIsOpen(true);
            }}
          >
            {`Compare (${String(picked.length)})`}
          </Button>
        }
        onRemove={(id) => remove(String(id))}
        onClose={clear}
      />
      <DialogModal
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        className='max-w-5xl'
      >
        <Dialog title='Pictures side by side' closeLabel='Close'>
          <PicturesCompared pictures={picked} />
        </Dialog>
      </DialogModal>
    </>
  );
};
