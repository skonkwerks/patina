import { createContext, type ReactNode } from 'react';

/**
 * Where `AppShell` shows the sidebar on a phone, other than its column: the bar of tabs at the
 * bottom of the screen, which holds the items marked `isTab` and the shell's Menu tab, or the menu
 * that tab opens, which holds the whole sidebar.
 */
export type SidebarPlacement =
  | Readonly<{
      kind: 'tabs';
      /** The Menu tab, the shell's own, after the app's tabs. */
      menuTab: ReactNode;
    }>
  | Readonly<{
      kind: 'menu';
      /** Closes the menu, which the sidebar does once the page has changed. */
      close: () => void;
    }>;

/** Set by `AppShell` around the sidebar it shows as its tabs or its menu; none in the column. */
export const SidebarPlacementContext = createContext<SidebarPlacement | null>(
  null,
);

/** The current page's path, which the sidebar gives its tabs, as the tree gives its links. */
export const SidebarRouteContext = createContext<string | undefined>(undefined);
