'use client';

import { createContext, use } from 'react';

/**
 * The state of the sidebar, returned by `useSidebar`.
 */
export type SidebarState = Readonly<{
  /** Whether the sidebar is reduced to icons. */
  isCollapsed: boolean;
}>;

export const SidebarContext = createContext<SidebarState>({
  isCollapsed: false,
});

/**
 * Returns the state of the surrounding `Sidebar`, for custom content that adapts when the sidebar
 * is collapsed. Outside a `Sidebar`, `isCollapsed` is `false`.
 */
export const useSidebar = (): SidebarState => use(SidebarContext);
