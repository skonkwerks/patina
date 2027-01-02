import { useEffect, useState } from 'react';

import { Button, DialogTrigger, MaskPainterDialog } from '@skonkwerks/patina';

const picture = {
  src: '/media/harbor.svg',
  alt: 'Two sailboats in a harbor, under a lighthouse',
};

const BlurredArea = () => {
  const [maskUrl, setMaskUrl] = useState<string>();
  useEffect(
    () => () => {
      if (maskUrl) {
        URL.revokeObjectURL(maskUrl);
      }
    },
    [maskUrl],
  );
  return (
    <div className='flex w-full max-w-xl flex-col items-start gap-4'>
      <div className='relative w-full overflow-hidden rounded-md'>
        <img {...picture} className='w-full' />
        {maskUrl && (
          <div
            className='absolute inset-0 backdrop-blur-md'
            style={{
              maskImage: `url(${maskUrl})`,
              maskMode: 'luminance',
              maskSize: '100% 100%',
            }}
          />
        )}
      </div>
      <DialogTrigger>
        <Button>Blur an area</Button>
        <MaskPainterDialog
          {...picture}
          title='Area to blur'
          closeLabel='Close'
          cancelLabel='Cancel'
          doneLabel='Blur'
          defaultMask={maskUrl}
          onDone={(mask) => setMaskUrl(URL.createObjectURL(mask))}
        />
      </DialogTrigger>
    </div>
  );
};
BlurredArea.displayName = 'BlurredArea';

export default BlurredArea;
