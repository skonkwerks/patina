import { useState } from 'react';

import { Button, DialogCancel, TextField } from '@skonkwerks/patina';

/**
 * The rename dialog's form. It mounts with the dialog, so each opening starts from the project's
 * name as it is; a form of one field holds it in `useState`.
 */
const C = ({
  name,
  onRename,
}: {
  name: string;
  onRename: (name: string) => void;
}) => {
  const [draft, setDraft] = useState(name);
  return (
    <>
      <TextField label='Name' value={draft} onChange={setDraft} autoFocus />
      <div className='flex justify-end gap-2'>
        <DialogCancel>Cancel</DialogCancel>
        <Button
          variant='solid'
          tone='primary'
          slot='close'
          onPress={() => onRename(draft)}
        >
          Rename
        </Button>
      </div>
    </>
  );
};

C.displayName = 'RenameForm';
export default C;
