import { useState } from 'react';

import { DropZone } from '@skonkwerks/patina';

const PhotoUpload = () => {
  const [message, setMessage] = useState('No file received');
  return (
    <div className='flex flex-col gap-3'>
      <DropZone
        title='Drop photos here'
        chooseLabel='Select photos'
        description='or select them'
        acceptedFileTypes={['image/*']}
        onFiles={(files) =>
          setMessage(files.map((file) => file.name).join(', '))
        }
        onDropError={(reason) =>
          setMessage(
            reason === 'too-many'
              ? 'Drop one file only.'
              : 'The drop contains no readable files.',
          )
        }
      />
      <p role='status' className='text-sm'>
        {message}
      </p>
    </div>
  );
};
PhotoUpload.displayName = 'PhotoUpload';

export default PhotoUpload;
