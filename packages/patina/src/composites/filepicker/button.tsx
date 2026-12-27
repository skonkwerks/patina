import type { Ref } from 'react';

import { Button, type ButtonProps } from '../../aria/button/index.js';
import { FilePicker } from './component.js';

export type FilePickerButtonProps = {
  /** The button's words, such as "Choose files". */
  label: string;
  /** MIME types or extensions the picker offers; what is accepted is the receiver's check. */
  acceptedFileTypes?: readonly string[];
  /** Whether the person may choose several files (the default) or one. */
  allowsMultiple?: boolean;
  /** The button cannot be pressed, and the picker does not open. */
  isDisabled?: boolean;
  /** Whether what the chosen files started is still running: the button shows it and cannot be pressed. */
  isPending?: boolean;
  /** The button's size, on the shared control scale. */
  size?: ButtonProps['size'];
  /** Called with the chosen files; choosing none calls nothing. */
  onFiles: (files: File[]) => void;
  /** React 19 ref prop: the button, for a caller that moves the focus to it. */
  ref?: Ref<HTMLButtonElement>;
};

/** A button that opens the file picker and hands the chosen files over; choosing none does nothing. */
export const FilePickerButton = ({
  label,
  acceptedFileTypes,
  allowsMultiple = true,
  isDisabled = false,
  isPending = false,
  size,
  onFiles,
  ref,
}: FilePickerButtonProps) => (
  <FilePicker
    allowsMultiple={allowsMultiple}
    onFiles={onFiles}
    acceptedFileTypes={acceptedFileTypes}
  >
    <Button ref={ref} size={size} isDisabled={isDisabled} isPending={isPending}>
      {label}
    </Button>
  </FilePicker>
);
