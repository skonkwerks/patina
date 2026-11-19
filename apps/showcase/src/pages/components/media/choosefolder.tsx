import { IconFolder } from '@tabler/icons-react';
import { useState } from 'react';

import { Button, FileTrigger } from '@skonkwerks/patina';

/** React Aria's file trigger around a button, here choosing a folder, with the files it held. */
const C = () => {
  const [names, setNames] = useState<readonly string[]>([]);
  return (
    <div className='flex flex-col items-start gap-2'>
      <FileTrigger
        acceptDirectory
        onSelect={(list) =>
          setNames(list ? [...list].map((file) => file.name) : [])
        }
      >
        <Button>
          <IconFolder aria-hidden className='size-4' />
          Choose a folder
        </Button>
      </FileTrigger>
      <p role='status' className='text-surface-foreground-muted text-sm'>
        {names.length === 0
          ? 'No folder chosen'
          : `${names.length === 1 ? 'One file' : `${String(names.length)} files`}: ${names.join(', ')}`}
      </p>
    </div>
  );
};

C.displayName = 'ChooseFolder';
export default C;
