'use client';

import { PendingStatus } from '../../spinner/index.js';
import { LoadFailure, type LoadFailureProps } from './failure.js';

export type LoadStatusProps = {
  /**
   * The properties of the `LoadFailure` to display, or `undefined` while the data is loading for
   * the first time.
   */
  failure: LoadFailureProps | undefined;
  /** The text displayed next to the progress indicator, such as "Loading projects". */
  pendingText: string;
};

/**
 * Displays a progress indicator while the data of a page or section is loading, and an error with
 * a retry button when loading fails. Replace it with the content when the data is loaded.
 */
export const LoadStatus = ({ failure, pendingText }: LoadStatusProps) =>
  failure ? <LoadFailure {...failure} /> : <PendingStatus text={pendingText} />;
