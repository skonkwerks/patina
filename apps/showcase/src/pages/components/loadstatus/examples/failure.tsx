import { useState } from 'react';

import { LoadStatus } from '@skonkwerks/patina';

const FailedOrders = () => {
  const [isRetrying, setIsRetrying] = useState(false);
  // Every retry fails after a second.
  const retry = () => {
    setIsRetrying(true);
    setTimeout(() => setIsRetrying(false), 1000);
  };
  return (
    <LoadStatus
      pendingText='Loading orders'
      failure={{
        message: 'The orders could not be loaded.',
        retryLabel: 'Retry',
        onRetry: retry,
        isRetrying,
      }}
    />
  );
};
FailedOrders.displayName = 'FailedOrders';

export default FailedOrders;
