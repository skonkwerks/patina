import { useRef, useState } from 'react';

import { Button, GridList } from '@skonkwerks/patina';

import { files, type ProjectFile } from './data.js';
import FileRow from './filerow.js';

/**
 * A list that starts empty: its empty state says what will appear and offers the way to add it.
 * "Add sample files" goes with the empty state it stands in, so its press first gives the focus to
 * "Empty the list", which stays; that button, once the list is empty again, says why it cannot be
 * pressed and keeps the focus.
 */
const C = () => {
  const [listed, setListed] = useState<readonly ProjectFile[]>([]);
  const [done, setDone] = useState('Nothing opened yet');
  const emptyButton = useRef<HTMLButtonElement>(null);
  return (
    <div className='flex w-full flex-col items-start gap-3'>
      <Button
        ref={emptyButton}
        onPress={() => setListed([])}
        disabledReason={listed.length === 0 ? 'Add files first' : undefined}
      >
        Empty the list
      </Button>
      <div className='w-full'>
        <GridList
          selectionMode='single'
          selectionBehavior='replace'
          aria-label='Uploads'
          emptyState={{
            title: 'No uploads yet',
            description: 'Files you upload to the project appear here.',
            actions: (
              <Button
                variant='solid'
                tone='primary'
                onPress={() => {
                  emptyButton.current?.focus();
                  setListed(files);
                }}
              >
                Add sample files
              </Button>
            ),
          }}
          onAction={(key) => {
            const file = listed.find((candidate) => candidate.id === key);
            if (file) {
              setDone(`Opened ${file.name}`);
            }
          }}
        >
          {listed.map((file) => (
            <FileRow key={file.id} file={file} onDone={setDone} />
          ))}
        </GridList>
      </div>
      <p role='status' className='text-surface-foreground-muted text-sm'>
        {listed.length === 0 ? 'The list is empty' : done}
      </p>
    </div>
  );
};
C.displayName = 'Uploads';

export default C;
