import { useState } from 'react';

import { DropZone } from '@skonkwerks/patina';

const LogoUpload = () => {
  const [message, setMessage] = useState('No file received');
  return (
    <div className='flex flex-col gap-3'>
      <DropZone
        title='Drop a logo here'
        chooseLabel='Select a logo'
        allowsMultiple={false}
        acceptedFileTypes={['image/svg+xml']}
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
LogoUpload.displayName = 'LogoUpload';

export default LogoUpload;
