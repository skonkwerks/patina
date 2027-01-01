'use client';

import { IconCheck, IconChevronRight } from '@tabler/icons-react';
import { type ReactNode, use } from 'react';
import {
  MenuItem as AriaMenuItem,
  type MenuItemProps as AriaMenuItemProps,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { MenuPendingContext } from '../../internal/menupending.js';
import { useMessages } from '../../internal/messages.js';
import { Spinner } from '../../spinner/index.js';
import { overlayOptionStyles } from '../popover/index.js';

/**
 * A menu item: the shared overlay option (its `base` slot with the keyboard's focus ring, and its
 * check for a selectable item), destructive items in the destructive color, and a submenu's
 * indicator.
 */
export const menuItemStyles = tv({
  extend: overlayOptionStyles,
  slots: {
    // Held off a long label, at the item's end.
    submenuIndicator: 'ml-auto flex shrink-0 pl-3',
    submenuIcon: 'h-4 w-4',
  },
  variants: {
    // A string applies to the item itself, the `base` slot the overlay option defines.
    isDestructive: { true: 'text-destructive' },
  },
});

export type MenuItemProps = Omit<
  AriaMenuItemProps,
  'className' | 'children'
> & {
  /** The label. Set `textValue` when it is not plain text. */
  children: ReactNode;
  /** Whether the action is destructive. The label is displayed in red. Defaults to `false`. */
  isDestructive?: boolean;
};

/**
 * An item of a `Menu`. Selected items display a check mark.
 */
export const MenuItem = ({
  isDestructive = false,
  children,
  ...rest
}: MenuItemProps) => {
  const pendingKey = use(MenuPendingContext);
  const isRunning = pendingKey !== null && pendingKey === rest.id;
  const words = useMessages().menu;
  return (
    <AriaMenuItem
      {...rest}
      textValue={
        rest.textValue ?? (typeof children === 'string' ? children : undefined)
      }
      className={({ isFocused, isFocusVisible, isDisabled }) =>
        menuItemStyles({
          isDestructive,
          isFocused,
          isFocusVisible,
          isDisabled,
        }).base()
      }
    >
      {({ isSelected, selectionMode, hasSubmenu }) => {
        const styles = menuItemStyles({ isSelected });
        return (
          <>
            {selectionMode !== 'none' && (
              <span className={styles.checkFrame()}>
                <IconCheck aria-hidden className={styles.check()} />
              </span>
            )}
            {children}
            {isRunning && (
              <span className={styles.submenuIndicator()}>
                <Spinner aria-label={words.runningLabel} />
              </span>
            )}
            {hasSubmenu && (
              <span className={styles.submenuIndicator()}>
                <IconChevronRight
                  aria-hidden
                  className={styles.submenuIcon()}
                />
              </span>
            )}
          </>
        );
      }}
    </AriaMenuItem>
  );
};
