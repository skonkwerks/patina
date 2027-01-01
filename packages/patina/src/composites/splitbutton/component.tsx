'use client';

import { IconChevronDown } from '@tabler/icons-react';
import type { ReactElement, ReactNode } from 'react';

import { ButtonBase } from '../../aria/button/base.js';
import type { ButtonProps } from '../../aria/button/index.js';
import { MenuTrigger } from '../../aria/menu/index.js';
import {
  splitButtonMenuIconStyles,
  splitButtonPartStyles,
  splitButtonStyles,
} from './styles.js';

export type SplitButtonProps = Omit<
  ButtonProps,
  'variant' | 'tone' | 'radius' | 'className' | 'tooltip'
> & {
  /**
   * The accessible name of the menu button, such as "Run options". Include the current value when
   * `menuContent` displays one.
   */
  menuLabel: string;
  /** The `Menu` that the menu button opens. */
  menu: ReactElement;
  /** Content of the menu button that replaces the chevron, such as the current value. */
  menuContent?: ReactNode;
  /**
   * Wraps the main button, such as in a `FilePicker`. Set `isDisabled` on the `FilePicker` whenever
   * the button is disabled. Use the same wrapper for every render.
   */
  wrapAction?: (action: ReactElement) => ReactNode;
};

/**
 * A primary button combined with a menu of related options or actions. Other properties, such as
 * `onPress` and `disabledReason`, apply to the main button. While `isPending` is `true`, both
 * buttons are disabled.
 */
export const SplitButton = ({
  menu,
  menuLabel,
  menuContent,
  wrapAction,
  size,
  isPending = false,
  children,
  ...props
}: SplitButtonProps) => {
  const styles = splitButtonStyles();
  const look = { variant: 'solid', tone: 'primary', size } as const;
  const action = (
    <ButtonBase
      {...props}
      isPending={isPending}
      styles={(state) =>
        splitButtonPartStyles({ ...state, ...look, join: 'action' })
      }
      pendingIndicator='leading'
      spinnerSize={size === 'sm' ? 'sm' : 'md'}
    >
      {children}
    </ButtonBase>
  );
  return (
    <div className={styles.root()}>
      {wrapAction ? wrapAction(action) : action}
      <MenuTrigger>
        <ButtonBase
          aria-label={menuLabel}
          isDisabled={isPending}
          styles={(state) =>
            menuContent === undefined
              ? splitButtonMenuIconStyles({ ...state, ...look, join: 'menu' })
              : splitButtonPartStyles({ ...state, ...look, join: 'menu' })
          }
          pendingIndicator='replace'
          spinnerSize={size === 'sm' ? 'sm' : 'md'}
        >
          {menuContent ?? (
            <IconChevronDown aria-hidden className={styles.chevron()} />
          )}
        </ButtonBase>
        {menu}
      </MenuTrigger>
    </div>
  );
};
