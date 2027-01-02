'use client';

import type { ComponentProps } from 'react';
import { Keyboard as AriaKeyboard } from 'react-aria-components';

import { keyboardStyles } from './styles.js';

export type KeyboardProps = Omit<
  ComponentProps<typeof AriaKeyboard>,
  'className'
> & {
  /** Additional class names for layout, such as margins. */
  className?: string;
};

/**
 * A key or a keyboard shortcut, displayed as a key. In a `MenuItem`, it is the accessible
 * description of the item.
 */
export const Keyboard = ({ className, ...props }: KeyboardProps) => (
  <AriaKeyboard {...props} className={keyboardStyles({ className })} />
);
