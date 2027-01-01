'use client';

import { type DragAndDropHooks, useDragAndDrop } from 'react-aria-components';

import {
  type DropFailureReason,
  readDroppedFiles,
} from '../../internal/droppedfiles.js';

/** The options of `useFileDrop`. */
export type UseFileDropOptions = Readonly<{
  /** Whether dropping is disabled. Defaults to `false`. */
  isDisabled?: boolean;
  /** Whether several files can be dropped at once. Defaults to `true`. */
  allowsMultiple?: boolean;
  /** Called with the dropped files. */
  onFiles: (files: File[]) => void;
  /** Called when a drop contains no usable file, with the reason. */
  onDropError: (reason: DropFailureReason) => void;
}>;

/** The value returned by `useFileDrop`, for the `fileDrop` property of a collection. */
export type FileDrop = Readonly<{
  /** The drag and drop hooks of React Aria. Used by the collection. */
  hooks: DragAndDropHooks;
  /** Whether dropping is disabled. */
  isDisabled: boolean;
}>;

/**
 * Accepts files dropped anywhere on a collection, such as `GridList` or `MediaStrip`. Pass the
 * returned value to its `fileDrop` property. To disable dropping, set `isDisabled` instead of
 * removing `fileDrop`. Files cannot be dropped with the keyboard, so also provide a `FilePicker`.
 */
export const useFileDrop = ({
  isDisabled = false,
  allowsMultiple = true,
  onFiles,
  onDropError,
}: UseFileDropOptions): FileDrop => ({
  hooks: useDragAndDrop({
    isDisabled,
    getDropOperation: () => 'copy',
    onRootDrop: (event) => {
      void readDroppedFiles(event.items, allowsMultiple).then((read) => {
        if ('files' in read) {
          onFiles(read.files);
        } else {
          onDropError(read.failure);
        }
      });
    },
  }).dragAndDropHooks,
  isDisabled,
});
