'use client';

import { Button } from '../../aria/button/index.js';
import { Alert } from '../alert/index.js';

export type LoadFailureProps = {
  /** The error message. */
  message: string;
  /** The label of the retry button. */
  retryLabel: string;
  /** Called when the user presses the retry button. */
  onRetry: () => void;
  /**
   * Whether the data is being loaded again. The retry button displays a progress indicator. Keep
   * the error displayed during this time, so that the button retains focus. Defaults to `false`.
   */
  isRetrying?: boolean;
};

/**
 * An error with a retry button, for data that could not be loaded. Pass it to the `error` property
 * of `Table` or `GridList`. When a retry succeeds, move focus to the heading of the content.
 */
export const LoadFailure = ({
  message,
  retryLabel,
  onRetry,
  isRetrying = false,
}: LoadFailureProps) => (
  <Alert
    tone='error'
    actions={
      <Button size='sm' isPending={isRetrying} onPress={onRetry}>
        {retryLabel}
      </Button>
    }
  >
    {message}
  </Alert>
);
