import { useState } from 'react';

import {
  type DropFailureReason,
  FilePickerButton,
  GridList,
  GridListItem,
  useFileDrop,
} from '@skonkwerks/patina';

const messages: Record<DropFailureReason, string> = {
  'no-files': 'Drop files, not text or links.',
  'too-many': 'Drop one file at a time.',
  'read-failed': 'The files could not be read.',
};

const AttachmentList = () => {
  const [names, setNames] = useState<readonly string[]>([]);
  const [failure, setFailure] = useState<DropFailureReason>();
  const add = (files: readonly File[]) => {
    setFailure(undefined);
    setNames((current) => [
      ...new Set([...current, ...files.map(({ name }) => name)]),
    ]);
  };
  const fileDrop = useFileDrop({ onFiles: add, onDropError: setFailure });
  return (
    <div className='flex w-full max-w-md flex-col items-start gap-3'>
      <FilePickerButton label='Add files' allowsMultiple onFiles={add} />
      <GridList
        aria-label='Attachments'
        className='w-full'
        emptyState={{
          title: 'No attachments',
          description: 'Drop files here or select Add files.',
        }}
        fileDrop={fileDrop}
      >
        {names.map((name) => (
          <GridListItem key={name} id={name}>
            {name}
          </GridListItem>
        ))}
      </GridList>
      {failure !== undefined && (
        <p role='alert' className='text-error text-sm'>
          {messages[failure]}
        </p>
      )}
    </div>
  );
};
AttachmentList.displayName = 'AttachmentList';

export default AttachmentList;
