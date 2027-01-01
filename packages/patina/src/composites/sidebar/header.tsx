'use client';

import type { ReactNode } from 'react';

import { useSidebar } from './context.js';
import { sidebarHeaderStyles } from './styles.js';

export type SidebarHeaderProps = {
  /** The logo and name displayed while the sidebar is expanded. */
  brand: ReactNode;
  /**
   * The compact logo displayed while the sidebar is collapsed. It requires the same accessible name
   * as `brand`.
   */
  mark: ReactNode;
};

/**
 * The header of a `Sidebar`.
 */
export const SidebarHeader = ({ brand, mark }: SidebarHeaderProps) => {
  const { isCollapsed } = useSidebar();
  return (
    <div className={sidebarHeaderStyles({ isCollapsed })}>
      {isCollapsed ? mark : brand}
    </div>
  );
};
