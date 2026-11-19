import { useState } from 'react';

import { GridList } from '@skonkwerks/patina';

import { files } from './data.js';
import FileRow from './filerow.js';

/** A list of files in the shared row layout, each opening from a press, Enter or its chevron. */
const C = () => {
  const [done, setDone] = useState('Nothing opened yet');
  return (
    <div className='flex w-full flex-col gap-2'>
      <GridList
        selectionMode='single'
        selectionBehavior='replace'
        aria-label='Files'
        emptyState={{
          title: 'No files yet',
          description: 'Files added to the project appear here.',
        }}
        onAction={(key) => {
          const file = files.find((candidate) => candidate.id === key);
          if (file) {
            setDone(`Opened ${file.name}`);
          }
        }}
      >
        {files.map((file) => (
          <FileRow key={file.id} file={file} onDone={setDone} />
        ))}
      </GridList>
      <p role='status' className='text-surface-foreground-muted text-sm'>
        {done}
      </p>
    </div>
  );
};
C.displayName = 'FilesList';

export default C;
