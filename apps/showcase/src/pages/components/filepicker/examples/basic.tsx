import { useState } from 'react';

import { Button, FilePicker } from '@skonkwerks/patina';

const PhotoPicker = () => {
  const [names, setNames] = useState<string[]>([]);
  const receive = (files: File[]) => setNames(files.map((file) => file.name));
  return (
    <div className='flex flex-col items-start gap-3'>
      <FilePicker acceptedFileTypes={['image/*']} onFiles={receive}>
        <Button>Select photos</Button>
      </FilePicker>
      <p role='status' className='text-sm'>
        {names.length === 0 ? 'No file selected' : names.join(', ')}
      </p>
    </div>
  );
};
PhotoPicker.displayName = 'PhotoPicker';

export default PhotoPicker;
