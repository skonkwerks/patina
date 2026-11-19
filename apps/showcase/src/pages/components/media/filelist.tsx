import { useState } from 'react';

import {
  type DropFailureReason,
  GridList,
  GridListItem,
  useFileDrop,
} from '@skonkwerks/patina';

import { dropFailureText } from './dropfailures.js';

/** A list that takes files dropped on it as a whole: its dashed frame says so. */
const C = () => {
  const [names, setNames] = useState<readonly string[]>([]);
  const [failure, setFailure] = useState<DropFailureReason>();
  const fileDrop = useFileDrop({
    onFiles: (files) => {
      setFailure(undefined);
      setNames((current) => [
        ...current,
        ...files
          .map((file) => file.name)
          .filter((fileName) => !current.includes(fileName)),
      ]);
    },
    onDropError: setFailure,
  });
  return (
    <div className='flex w-full max-w-md flex-col gap-2'>
      <GridList
        aria-label='Attachments'
        emptyState={{
          title: 'No attachments yet',
          description: 'Files you drop on this list appear here.',
        }}
        fileDrop={fileDrop}
      >
        {names.map((fileName) => (
          <GridListItem key={fileName} id={fileName}>
            {fileName}
          </GridListItem>
        ))}
      </GridList>
      {failure !== undefined && (
        <p role='alert' className='text-error text-sm'>
          {dropFailureText[failure]}
        </p>
      )}
    </div>
  );
};

C.displayName = 'FileList';
export default C;
