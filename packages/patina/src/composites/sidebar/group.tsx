'use client';

import { type ReactNode, use } from 'react';

import {
  NavigationTreeHeader,
  NavigationTreeSection,
} from '../../aria/navigationtree/index.js';
import { SidebarPlacementContext } from '../../internal/sidebarplacement.js';
import { useSidebar } from './context.js';

export type SidebarGroupProps = {
  /** A unique identifier among all groups and items of the sidebar. */
  id: string;
  /** The name of the group. It is visually hidden while the sidebar is collapsed. */
  title: string;
  /** The `SidebarItem`s of the group. */
  children: ReactNode;
};

/**
 * A named group of items in a `Sidebar`. Groups are separated by a line.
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
