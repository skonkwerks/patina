import { useState } from 'react';

import { Button, MaskPainter, type PaintedMask } from '@skonkwerks/patina';

const SkyMask = () => {
  const [mask, setMask] = useState<PaintedMask>();

  const download = async () => {
    if (!mask) {
      return;
    }
    const url = URL.createObjectURL(await mask.toBlob());
    const link = document.createElement('a');
    link.href = url;
    link.download = 'mask.png';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className='flex w-full max-w-3xl flex-col gap-4'>
      <MaskPainter
        src='/media/harbor.svg'
        alt='Two sailboats in a harbor, under a lighthouse'
        aria-label='Area to select'
        onChange={setMask}
      />
      <Button
        className='self-start'
        disabledReason={
          mask === undefined || mask.isEmpty ? 'Paint an area first' : undefined
        }
        onPress={() => void download()}
      >
        Download mask
      </Button>
    </div>
  );
};
SkyMask.displayName = 'SkyMask';

export default SkyMask;
