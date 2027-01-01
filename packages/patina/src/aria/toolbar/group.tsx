'use client';

import type { ReactNode } from 'react';
import { Group } from 'react-aria-components';
import { tv } from 'tailwind-variants';

/**
 * A group lays its controls out as the toolbar does, in its direction, alignment, spacing and
 * wrapping, so grouping changes what assistive technology hears and nothing of what is seen.
 */
export const toolbarGroupStyles = tv({
  base: 'flex [flex-direction:inherit] [flex-wrap:inherit] [align-items:inherit] [gap:inherit]',
});

export type ToolbarGroupProps = {
  /** The accessible name of the group, such as "Clipboard". */
  'aria-label': string;
  /** The controls of the group. */
  children: ReactNode;
  /** Additional class names for layout, such as margins. */
  className?: string;
};

/**
 * A named group of controls in a `Toolbar`. The name is not displayed.
 */
export const ToolbarGroup = ({ className, ...rest }: ToolbarGroupProps) => (
  <Group {...rest} className={toolbarGroupStyles({ className })} />
);
