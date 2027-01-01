'use client';

import { Spinner } from './component.js';
import { pendingStatusStyles } from './styles.js';

export type PendingStatusProps = {
  /** The description of the operation, such as "Loading orders". */
  text: string;
  /** Additional class names, such as a text color. */
  className?: string;
};

/**
 * A spinner with a visible description, announced as a status.
 */
export const PendingStatus = ({ text, className }: PendingStatusProps) => (
  <p role='status' className={pendingStatusStyles({ className })}>
    <Spinner />
    {text}
  </p>
);
