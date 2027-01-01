'use client';

import type { Ref } from 'react';
import {
  FileTrigger as AriaFileTrigger,
  type FileTriggerProps as AriaFileTriggerProps,
} from 'react-aria-components';

export type FileTriggerProps = AriaFileTriggerProps & {
  /** A ref to the hidden file input. */
  ref?: Ref<HTMLInputElement>;
};

/**
 * Opens the file dialog of the browser when the button inside it is pressed.
 */
export const FileTrigger = (props: FileTriggerProps) => (
  <AriaFileTrigger {...props} />
);
