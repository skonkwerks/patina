import { useState } from 'react';

import { CopyButton } from '@skonkwerks/patina';

const LINK = 'https://example.com/orders/1041';

const OrderLink = () => {
  const [hasFailed, setHasFailed] = useState(false);
  return (
    <div className='text-sm'>
      <p className='flex items-center gap-1'>
        {LINK}
        <CopyButton
          value={LINK}
          aria-label='Copy link'
          onCopy={() => setHasFailed(false)}
          onCopyError={() => setHasFailed(true)}
        />
      </p>
      {hasFailed && (
        <p className='text-error'>
          The browser did not allow copying. Select the link and copy it.
        </p>
      )}
    </div>
  );
};
OrderLink.displayName = 'OrderLink';

export default OrderLink;
