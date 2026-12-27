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
  /** The short statement in the zone: "Drop files here". */
  title: string;
  /** The line under it, before the button: "or choose them". */
  description?: string;
  /** The label of the file picker button. */
  chooseLabel: string;
  /** MIME types or extensions the picker offers; a drop is not limited by it. */
  acceptedFileTypes?: readonly string[];
  /**
   * Whether the zone takes several files (the default) or one: a drop of several where it takes one
   * is reported as `too-many`.
   */
  allowsMultiple?: boolean;
  /** The zone takes no drop and its button cannot be pressed. */
  isDisabled?: boolean;
  /** Called with the files dropped on the zone or chosen through its button. */
  onFiles: (files: File[]) => void;
  /**
   * A drop that gave no files: `no-files` when it held none (text, a link), `too-many` when it held
   * several files and the zone takes one, `read-failed` when the files could not be read. The caller
   * shows the failure beside the zone.
   */
  onDropError: (reason: DropFailureReason) => void;
  /**
   * React 19 ref prop: the zone's file picker button, its one visible control. For a caller that
   * gives the focus back to the zone, such as when the person dismisses a drop's failure.
   */
  ref?: Ref<HTMLButtonElement>;
  /** Layout only: the zone's place and size in its parent. */
  className?: string;
};

/**
 * A target for dropped files with a file picker inside it, so the same handler receives files from
 * either. Drops are files only: a drop without files, one with several files where the zone takes
 * one, or one whose files cannot be read, is reported through `onDropError`, never ignored.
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
