import { useState } from 'react';
import type { FileDropItem } from 'react-aria-components';

import {
  type DropFailureReason,
  DropTarget,
  FilePickerButton,
} from '@skonkwerks/patina';

import { dropFailureText } from './dropfailures.js';

/**
 * A cover image that takes one dropped file, with its own button to choose one instead. A drop
 * that gives no cover says why, as `DropZone` does: one with no file, one with several, or one
 * whose file could not be read.
 */
const C = () => {
  const [name, setName] = useState<string>();
  const [failure, setFailure] = useState<DropFailureReason>();
  const take = (fileName: string | undefined) => {
    setFailure(undefined);
    setName(fileName);
  };
  return (
    <div className='flex flex-col gap-2'>
      <DropTarget
        aria-label='Drop a cover image'
        getDropOperation={() => 'copy'}
        onDrop={(event) => {
          const files = event.items.filter(
            (item): item is FileDropItem => item.kind === 'file',
          );
          const [file] = files;
          if (file === undefined) {
            setFailure('no-files');
          } else if (files.length > 1) {
            setFailure('too-many');
          } else {
            void file.getFile().then(
              (read) => take(read.name),
              () => setFailure('read-failed'),
            );
          }
        }}
        className='inline-flex'
      >
        <div className='bg-overlay border-overlay-border flex w-64 flex-col items-center gap-3 rounded-lg border p-4'>
          <div className='bg-neutral text-neutral-foreground flex h-24 w-full items-center justify-center rounded-md px-2 text-center text-sm'>
            {name ?? 'No cover'}
          </div>
          <FilePickerButton
            label='Choose cover'
            size='sm'
            allowsMultiple={false}
            acceptedFileTypes={['image/*']}
            onFiles={(chosen) => take(chosen[0]?.name)}
          />
        </div>
      </DropTarget>
      {failure !== undefined && (
        <p role='alert' className='text-error w-64 text-sm'>
          {dropFailureText[failure]}
        </p>
      )}
    </div>
  );
};

C.displayName = 'CoverDrop';
export default C;
