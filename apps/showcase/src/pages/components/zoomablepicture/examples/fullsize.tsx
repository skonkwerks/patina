import { useState } from 'react';

import { ZoomablePicture } from '@skonkwerks/patina';

const PreviewedPicture = () => {
  const [fullSizeSrc, setFullSizeSrc] = useState<string>();
  return (
    <div className='h-80'>
      <ZoomablePicture
        src='/media/harbor.svg?preview'
        alt='Harbor at noon'
        width={1600}
        height={900}
        fullSizeSrc={fullSizeSrc}
        onFullSizeWanted={() => setFullSizeSrc('/media/harbor.svg')}
      />
    </div>
  );
};
PreviewedPicture.displayName = 'PreviewedPicture';

export default PreviewedPicture;
