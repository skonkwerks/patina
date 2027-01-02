'use client';

import { DialogModal } from '../../aria/dialog/index.js';
import DialogContent, { type DialogContentProps } from './dialogcontent.js';
import { maskPainterDialogStyles } from './styles.js';

export type MaskPainterDialogProps = DialogContentProps & {
  /** Whether the dialog is open. Omit it inside a `DialogTrigger`. */
  isOpen?: boolean;
  /** Called when the dialog opens or closes. Omit it inside a `DialogTrigger`. */
  onOpenChange?: (isOpen: boolean) => void;
  /** Additional class names for the size, such as `max-w-4xl` or `h-[70vh]`. */
  className?: string;
};

/**
 * Displays a `MaskPainter` in a modal dialog with buttons to cancel and to complete the mask.
 * `Escape` and a press outside the dialog do not close it, because that would discard the mask.
 */
export const MaskPainterDialog = ({
  isOpen,
  onOpenChange,
  className,
  ...content
}: MaskPainterDialogProps) => (
  <DialogModal
    isOpen={isOpen}
    onOpenChange={onOpenChange}
    isDismissable={false}
    className={maskPainterDialogStyles().modal({ className })}
  >
    <DialogContent {...content} />
  </DialogModal>
);
