import { type ReactNode, use } from 'react';

import {
  NavigationTreeHeader,
  NavigationTreeSection,
} from '../../aria/navigationtree/index.js';
import { SidebarPlacementContext } from '../../internal/sidebarplacement.js';
import { useSidebar } from './context.js';

export type SidebarGroupProps = {
  /** The group's key, unique among every key in the sidebar's tree, its items' included. */
  id: string;
  /** The group's name, over its items; on the rail it is visually hidden and still names the group. */
  title: string;
  /** The group's `SidebarItem`s. */
  children: ReactNode;
};

/**
 * A named group of the sidebar's items. A group after the first is set off by a line, which stays
 * on the rail, where the name is hidden, so the groups still read as groups there. In a phone's
 * tab bar the groups fall away, and their tabs stand in one row.
 */
export const SidebarGroup = ({ id, title, children }: SidebarGroupProps) => {
  const { isCollapsed } = useSidebar();
  if (use(SidebarPlacementContext)?.kind === 'tabs') {
    return children;
  }
  return (
    <NavigationTreeSection id={id}>
      <NavigationTreeHeader isHidden={isCollapsed}>
        {title}
      </NavigationTreeHeader>
      {children}
    </NavigationTreeSection>
  );
};
