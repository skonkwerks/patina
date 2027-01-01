'use client';

import type { DialogCloseOptions } from '../../aria/dialog/index.js';
import { Confirmation } from './confirmation.js';
import type { Question } from './question.js';

/**
 * The options of the `close` function that `onAction` receives.
 */
export type AlertDialogCloseOptions = DialogCloseOptions;

type ContentProps = Omit<Question, 'onAction'> & {
  /** `AlertDialogProps.onAction`. */
  onAction: (close: (options?: AlertDialogCloseOptions) => void) => void;
  /**
   * Closes the dialog: the `Dialog`'s `close`, which gives the focus to the page's heading when the
   * write removed the opener.
   */
  close: (options?: AlertDialogCloseOptions) => void;
};

/**
 * A sidecar of `AlertDialog`, private to the family: the confirmation inside the dialog, which
 * mounts with each opening and leaves with the modal. Its action hands the write the `Dialog`'s
 * `close`, so a write that removed the control that opened the dialog closes it with
 * `isOpenerRemoved`, and the `Dialog` gives the focus to the page's heading as it leaves.
 */
const C = ({ onAction, close, ...confirmation }: ContentProps) => (
  <Confirmation {...confirmation} onAction={() => onAction(close)} />
);

C.displayName = 'AlertDialogContent';
export default C;
