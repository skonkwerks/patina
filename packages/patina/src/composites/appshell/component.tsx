'use client';

import type { ReactNode } from 'react';

import { SidePanelProvider } from '../sidepanel/index.js';
import ShellLayout from './layout.js';

export type AppShellProps = {
  /**
   * The navigation, typically a `Sidebar`. With `hasPhoneLayout`, it is displayed as a tab bar and
   * a menu on narrow windows.
   */
  sidebar: ReactNode;
  /**
   * Whether the layout adapts to windows narrower than 768 pixels: `topBar` and a tab bar replace
   * the sidebar, page margins are reduced, and dialogs open as sheets from the bottom edge.
   * Defaults to `false`.
   */
  hasPhoneLayout?: boolean;
  /**
   * The content of the top bar in the phone layout, such as a logo and a search button. Use
   * `ms-auto` to align an element to the end.
   */
  topBar?: ReactNode;
  /**
   * Controls displayed at the end of the first row of every `Page`, such as a search field. In the
   * phone layout they are hidden on narrow windows; place their equivalents in `topBar`.
   */
  pageActions?: ReactNode;
  /**
   * The label of the menu tab and the title of the menu in the phone layout. Defaults to the
   * `appShell.menuLabel` message.
   */
  menuLabel?: string;
  /**
   * The accessible name of the close button of the menu. Defaults to the `appShell.menuCloseLabel`
   * message.
   */
  menuCloseLabel?: string;
  /** The current page, such as the outlet of a router. */
  children: ReactNode;
  /** The accessible name of the close button of the side panel. */
  panelCloseLabel: string;
  /**
   * The notification region, typically a `ToastRegion`. To keep it clear of the side panel, use the
   * CSS variable `--side-panel-offset`, which is the width of the open panel.
   */
  notifications?: ReactNode;
  /**
   * Content displayed below every page, such as a `SelectionTray`. It reduces the height of the
   * page instead of covering it. Its height is available as the CSS variable `--tray-offset`.
   */
  tray?: ReactNode;
};

/**
 * The layout of an application: the sidebar, the scrolling page, the side panel, the tray and the
 * notification region. Render it once, above the router outlet. It provides the state of the side
 * panel for `useSidePanel`. The elements that contain it must have the full height of the window.
 */
export const AppShell = ({ children, ...layout }: AppShellProps) => (
  <SidePanelProvider>
    <ShellLayout {...layout}>{children}</ShellLayout>
  </SidePanelProvider>
);
