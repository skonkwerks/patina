import { useState } from 'react';

import { Button, FileTrigger } from '@skonkwerks/patina';

const SelectPhotos = () => {
  const [count, setCount] = useState(0);
  return (
    <div className='flex items-center gap-3 text-sm'>
      <FileTrigger
        allowsMultiple
        acceptedFileTypes={['image/*']}
        onSelect={(files) => setCount(files?.length ?? 0)}
      >
        <Button>Select photos</Button>
      </FileTrigger>
      <span role='status'>Selected: {count}</span>
    </div>
  );
};
SelectPhotos.displayName = 'SelectPhotos';

export default SelectPhotos;
