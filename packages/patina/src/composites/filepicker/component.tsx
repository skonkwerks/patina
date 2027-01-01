'use client';

import type { ReactNode } from 'react';

import { FileTrigger } from '../../aria/filetrigger/index.js';

export type FilePickerProps = {
  /**
   * The MIME types or file extensions offered in the file dialog. Users can override it, so
   * validate the files in `onFiles`.
   */
  acceptedFileTypes?: readonly string[];
  /** Whether several files can be selected. Defaults to `true`. */
  allowsMultiple?: boolean;
  /** Called with the selected files. It is not called when the user cancels. */
  onFiles: (files: File[]) => void;
  /**
   * Whether the file dialog is prevented from opening. Set it when the child has a
   * `disabledReason`, because such a button can still be pressed. Defaults to `false`.
   */
  isDisabled?: boolean;
  /** One pressable element that opens the file dialog, such as a `Button`. */
  children: ReactNode;
};

/**
 * Opens the file dialog of the operating system when its child is pressed. Use `FilePickerButton`
 * for a standard button.
 */
export const FilePicker = ({
  acceptedFileTypes,
  allowsMultiple = true,
  onFiles,
  isDisabled = false,
  children,
}: FilePickerProps) => (
  <FileTrigger
    // React Aria's FileTrigger opens its hidden file input on any press of its child, and gives no
    // way to disable it. A disabled input ignores the click, so the picker refuses the press there
    // and the tree around the child never changes. This relies on FileTrigger's implementation, not
    // its documented API: that its ref reaches the hidden input, and that a press opens the picker
    // through input.click() and nothing else does (react-aria-components 1.23.0). Check it again on
    // every React Aria upgrade; the SplitButton WrappedAction story is the check.
    ref={(input) => {
      if (input) {
        input.disabled = isDisabled;
      }
    }}
    acceptedFileTypes={acceptedFileTypes ? [...acceptedFileTypes] : undefined}
    allowsMultiple={allowsMultiple}
    onSelect={(list) => {
      const files = list ? [...list] : [];
      if (files.length > 0) {
        onFiles(files);
      }
    }}
  >
    {children}
  </FileTrigger>
);
