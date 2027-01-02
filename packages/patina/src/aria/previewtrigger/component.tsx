'use client';

import type { ReactNode } from 'react';
import {
  PreviewTrigger as AriaPreviewTrigger,
  type PreviewTriggerProps as AriaPreviewTriggerProps,
} from 'react-aria-components';

export type PreviewTriggerProps = AriaPreviewTriggerProps & {
  /** A focusable element, such as `Link`, followed by the `Popover` that contains the preview. */
  children: ReactNode;
  /** The time in milliseconds before the preview opens. Defaults to 600. */
  delay?: number;
  /** The time in milliseconds before the preview closes. Defaults to 200. */
  closeDelay?: number;
};

/**
 * Displays a preview of what an element refers to in a `Popover`, on hover, keyboard focus or a long
 * press. Unlike a tooltip, the preview can contain interactive elements.
 */
export const PreviewTrigger = (props: PreviewTriggerProps) => (
  <AriaPreviewTrigger {...props} />
);
