import { useState } from 'react';

import { type DropFailureReason, DropZone } from '@skonkwerks/patina';

import { dropFailureText } from './dropfailures.js';

/** The drop zone, and under it the files it received or why a drop gave none. */
const C = () => {
  const [files, setFiles] = useState<readonly string[]>([]);
  const [failure, setFailure] = useState<DropFailureReason>();
  return (
    <div className='flex w-full max-w-md flex-col gap-2'>
      <DropZone
        title='Drop files here'
        description='or choose them'
        chooseLabel='Choose files'
        allowsMultiple
        onFiles={(received) => {
          setFailure(undefined);
          setFiles(received.map((file) => file.name));
        }}
        onDropError={setFailure}
      />
      {failure !== undefined && (
        <p role='alert' className='text-error text-sm'>
          {dropFailureText[failure]}
        </p>
      )}
      <p role='status' className='text-surface-foreground-muted text-sm'>
        {files.length === 0 ? 'No files yet' : `Received: ${files.join(', ')}`}
      </p>
    </div>
  );
};

C.displayName = 'FilesDropZone';
export default C;
