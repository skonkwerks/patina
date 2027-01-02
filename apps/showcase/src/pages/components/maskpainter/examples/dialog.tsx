import { useState } from 'react';

import { Button, DialogTrigger, MaskPainterDialog } from '@skonkwerks/patina';

const AreaToReplace = () => {
  const [mask, setMask] = useState<Blob>();
  return (
    <div className='flex items-center gap-3'>
      <DialogTrigger>
        <Button>{mask ? 'Edit area' : 'Select area'}</Button>
        <MaskPainterDialog
          title='Area to replace'
          closeLabel='Close'
          cancelLabel='Cancel'
          doneLabel='Done'
          src='/media/harbor.svg'
          alt='Two sailboats in a harbor, under a lighthouse'
          maskFormat='transparent'
          defaultMask={mask}
          onDone={setMask}
        />
      </DialogTrigger>
      {mask && (
        <Button variant='ghost' onPress={() => setMask(undefined)}>
          Remove area
        </Button>
      )}
    </div>
  );
};
AreaToReplace.displayName = 'AreaToReplace';

export default AreaToReplace;
