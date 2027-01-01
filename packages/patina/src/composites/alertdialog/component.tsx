'use client';

import {
  Dialog,
  DialogModal,
  type DialogModalProps,
} from '../../aria/dialog/index.js';
import Content, { type AlertDialogCloseOptions } from './content.js';
import type { Question } from './question.js';

export type { AlertDialogCloseOptions };

export type AlertDialogProps = Omit<Question, 'onAction'> &
  Pick<DialogModalProps, 'isOpen' | 'defaultOpen' | 'onOpenChange'> & {
    /** The title, which is also the accessible name. */
    title: string;
    /** The accessible name of the close button. */
    closeLabel: string;
    /**
     * Whether the action is running. The confirm button displays a progress indicator, and the
     * dialog cannot be dismissed. Defaults to `false`.
     */
    isPending?: boolean;
    /**
     * Called when the user confirms. The dialog stays open until the application calls `close`,
     * typically after the action succeeds. Pass `{ isOpenerRemoved: true }` when the action removes
     * the element that opened the dialog, so that focus moves to the page heading.
     */
    onAction: (close: (options?: AlertDialogCloseOptions) => void) => void;
  };

/**
 * A modal dialog that asks the user to confirm an action. Open it with a `DialogTrigger`, or
 * control it with `isOpen` and `onOpenChange`.
 */
export const AlertDialog = ({
  title,
  closeLabel,
  onAction,
  isOpen,
  defaultOpen,
  onOpenChange,
  isPending = false,
  ...confirmation
}: AlertDialogProps) => (
  <DialogModal
    isOpen={isOpen}
    defaultOpen={defaultOpen}
    onOpenChange={onOpenChange}
    isDismissDisabled={isPending}
  >
    <Dialog role='alertdialog' title={title} closeLabel={closeLabel}>
      {({ close }) => (
        <Content {...confirmation} onAction={onAction} close={close} />
      )}
    </Dialog>
  </DialogModal>
);
