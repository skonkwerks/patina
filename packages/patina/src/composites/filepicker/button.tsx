'use client';

import type { Ref } from 'react';

import { Button, type ButtonProps } from '../../aria/button/index.js';
import { FilePicker } from './component.js';

export type FilePickerButtonProps = {
  /** The label of the button. */
  label: string;
  /**
   * The MIME types or file extensions offered in the file dialog. Users can override it, so
   * validate the files in `onFiles`.
   */
  acceptedFileTypes?: readonly string[];
  /** Whether several files can be selected. Defaults to `true`. */
  allowsMultiple?: boolean;
  /** Whether the button is disabled. Defaults to `false`. */
  isDisabled?: boolean;
  /**
   * Whether the files are being processed. The button displays a progress indicator and cannot be
   * pressed. Defaults to `false`.
   */
  isPending?: boolean;
  /** The size of the button. */
  size?: ButtonProps['size'];
  /** Called with the selected files. It is not called when the user cancels. */
  onFiles: (files: File[]) => void;
  /** A ref to the button element. */
  ref?: Ref<HTMLButtonElement>;
};

/**
 * A `Button` that opens the file dialog.
 */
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
