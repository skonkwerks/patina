import { useState } from 'react';

import { Button, DropTarget, FileTrigger } from '@skonkwerks/patina';

const Attachment = () => {
  const [name, setName] = useState('none');
  return (
    <DropTarget
      onDrop={({ items }) =>
        setName(
          items
            .flatMap((item) => (item.kind === 'file' ? [item.name] : []))
            .join(', '),
        )
      }
    >
      <div className='flex items-center gap-3 p-4 text-sm'>
        <FileTrigger onSelect={(files) => setName(files?.[0]?.name ?? 'none')}>
          <Button>Select file</Button>
        </FileTrigger>
        <span role='status'>File: {name}</span>
      </div>
    </DropTarget>
  );
};
Attachment.displayName = 'Attachment';

export default Attachment;
