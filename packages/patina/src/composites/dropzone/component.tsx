'use client';

import { IconDownload } from '@tabler/icons-react';
import type { Ref } from 'react';
import { DropZone as AriaDropZone, Text } from 'react-aria-components';

import {
  type DropFailureReason,
  readDroppedFiles,
} from '../../internal/droppedfiles.js';
import { FilePickerButton } from '../filepicker/index.js';
import { dropZoneStyles } from './styles.js';

export type DropZoneProps = {
  /** The instruction, such as "Drop files here". */
  title: string;
  /** A second line under the title, such as "or select them". */
  description?: string;
  /** The label of the button that opens the file dialog. */
  chooseLabel: string;
  /**
   * The MIME types or file extensions offered in the file dialog. Dropped files are not filtered,
   * so validate the files in `onFiles`.
   */
  acceptedFileTypes?: readonly string[];
  /**
   * Whether several files are accepted. When `false`, dropping several files calls `onDropError`
   * with `too-many`. Defaults to `true`.
   */
  allowsMultiple?: boolean;
  /** Whether dropping and selecting files is disabled. Defaults to `false`. */
  isDisabled?: boolean;
  /** Called with the dropped or selected files. */
  onFiles: (files: File[]) => void;
  /**
   * Called when a drop is rejected: `no-files` when it contains no files, `too-many` when it
   * contains several and one is accepted, and `read-failed` when the files cannot be read. Display
   * a message near the component.
   */
  onDropError: (reason: DropFailureReason) => void;
  /** A ref to the button element. */
  ref?: Ref<HTMLButtonElement>;
  /** Additional class names for layout, such as a width. */
  className?: string;
};

/**
 * An area that accepts dropped files, with a button that opens the file dialog.
 */
export const DropZone = ({
  title,
  description,
  chooseLabel,
  acceptedFileTypes,
  allowsMultiple = true,
  isDisabled = false,
  onFiles,
  onDropError,
  ref,
  className,
}: DropZoneProps) => {
  const styles = dropZoneStyles({ isDisabled });
  return (
    <AriaDropZone
      isDisabled={isDisabled}
      getDropOperation={() => 'copy'}
      onDrop={(event) => {
        void readDroppedFiles(event.items, allowsMultiple).then((read) => {
          if ('files' in read) {
            onFiles(read.files);
          } else {
            onDropError(read.failure);
          }
        });
      }}
      className={({ isDropTarget, isFocusVisible }) =>
        dropZoneStyles({ isDropTarget, isDisabled, isFocusVisible }).root({
          className,
        })
      }
    >
      <IconDownload aria-hidden className={styles.icon()} />
      <Text slot='label' className={styles.title()}>
        {title}
      </Text>
      {description && <p className={styles.description()}>{description}</p>}
      <FilePickerButton
        ref={ref}
        label={chooseLabel}
        size='sm'
        isDisabled={isDisabled}
        allowsMultiple={allowsMultiple}
        onFiles={onFiles}
        acceptedFileTypes={acceptedFileTypes}
      />
    </AriaDropZone>
  );
};
