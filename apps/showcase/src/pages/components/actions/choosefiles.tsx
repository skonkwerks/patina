import { IconUpload } from '@tabler/icons-react';
import { useState } from 'react';

import { Button, FilePicker } from '@skonkwerks/patina';

/** A button that opens the browser's file picker, with the names of the files chosen. */
const C = () => {
  const [files, setFiles] = useState<readonly string[]>([]);
  return (
    <div className='flex flex-col items-start gap-2'>
      <FilePicker
        allowsMultiple
        onFiles={(chosen) => setFiles(chosen.map((file) => file.name))}
      >
        <Button>
          <IconUpload aria-hidden className='size-4' />
          Choose files
        </Button>
      </FilePicker>
      <p role='status' className='text-surface-foreground-muted text-sm'>
        {files.length === 0 ? 'No files chosen' : files.join(', ')}
      </p>
    </div>
  );
};
C.displayName = 'ChooseFiles';

export default C;
