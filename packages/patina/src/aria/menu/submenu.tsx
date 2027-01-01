'use client';

import { useState } from 'react';
import {
  Menu as AriaMenu,
  type MenuProps as AriaMenuProps,
  SubmenuTrigger,
} from 'react-aria-components';

import { ScrollBars } from '../../scrollbars/bars.js';
import { Popover } from '../popover/index.js';
import { menuStyles } from './component.js';

export { SubmenuTrigger };

/** How far a submenu overlaps the menu it opens from, so its first item is level with its opener. */
const SUBMENU_OFFSET_PX = -2;

const SUBMENU_CROSS_OFFSET_PX = -5;

/** A `Submenu`'s props: React Aria's menu props; React Aria places it beside its item. */
export type SubmenuProps<T extends object> = Omit<
  AriaMenuProps<T>,
  'className'
>;

/**
 * A menu opened by an item of another menu. Place it in a `SubmenuTrigger` after the item.
 */
export const Submenu = <T extends object>(props: SubmenuProps<T>) => {
  const styles = menuStyles();
  const [menu, setMenu] = useState<HTMLDivElement | null>(null);
  return (
    <Popover
      offset={SUBMENU_OFFSET_PX}
      crossOffset={SUBMENU_CROSS_OFFSET_PX}
      className={styles.popover()}
    >
      <AriaMenu {...props} ref={setMenu} className={styles.menu()} />
      <ScrollBars scroller={menu} layer='overlay' />
    </Popover>
  );
};
