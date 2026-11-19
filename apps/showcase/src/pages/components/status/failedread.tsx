import { useState } from 'react';

import { LoadStatus } from '@skonkwerks/patina';

/** How long the example's read takes to answer again. */
const RETRY_MS = 1200;

/**
 * A read that failed, with Retry. In this example the read fails again each time, so Retry shows
 * its spinner while it runs, keeps the focus, and the failure stays.
 */
const C = () => {
  const [isRetrying, setIsRetrying] = useState(false);
  const [attempts, setAttempts] = useState(1);
  return (
    <LoadStatus
      pendingText='Loading projects'
      failure={{
        message: `The projects could not be read: the server did not answer (attempt ${String(attempts)}).`,
        retryLabel: 'Retry',
        isRetrying,
        onRetry: () => {
          setIsRetrying(true);
          setTimeout(() => {
            setIsRetrying(false);
            setAttempts((count) => count + 1);
          }, RETRY_MS);
        },
      }}
    />
  );
};

C.displayName = 'FailedRead';
export default C;
