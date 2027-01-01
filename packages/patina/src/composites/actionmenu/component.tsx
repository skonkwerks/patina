'use client';

import { IconDotsVertical } from '@tabler/icons-react';
import { type ReactNode, useRef } from 'react';
import type { Key } from 'react-aria-components';

import { IconButton } from '../../aria/iconbutton/index.js';
import { Menu, MenuTrigger } from '../../aria/menu/index.js';
import { actionMenuStyles } from './styles.js';

export type ActionMenuProps = {
  /**
   * The accessible name of the button. Include the name of the item, such as "Actions for Invoice
   * 12".
   */
  'aria-label': string;
  /** The size of the button. Defaults to `md`. */
  size?: 'sm' | 'md';
  /**
   * Whether an action is running. The button displays a progress indicator, and the menu cannot be
   * opened. Defaults to `false`.
   */
  isPending?: boolean;
  /** Whether the button is disabled. Defaults to `false`. */
  isDisabled?: boolean;
  /**
   * Called with the `id` of the selected item and the button element. Pass the element as the
   * `trigger` of a side panel that the action opens.
   */
  onAction: (key: Key, control: HTMLButtonElement | null) => void;
  /** `MenuItem`s, optionally grouped by `MenuSeparator`. */
  children: ReactNode;
};

/**
 * A menu of actions for an item, opened by a button with a vertical ellipsis. Place it at the end
 * of a row or header.
 */
export const ActionMenu = ({
  'aria-label': ariaLabel,
  size = 'md',
  isPending = false,
  isDisabled = false,
  onAction,
  children,
}: ActionMenuProps) => {
  const control = useRef<HTMLButtonElement>(null);
  return (
    <MenuTrigger>
      <IconButton
        ref={control}
        aria-label={ariaLabel}
        size={size}
        isPending={isPending}
        isDisabled={isDisabled}
      >
        <IconDotsVertical aria-hidden className={actionMenuStyles().icon()} />
      </IconButton>
      <Menu onAction={(key) => onAction(key, control.current)}>{children}</Menu>
    </MenuTrigger>
  );
};
