import type { ReactNode } from 'react';

import { SidePanelProvider } from '../sidepanel/index.js';
import ShellLayout from './layout.js';

export type AppShellProps = {
  /**
   * The sidebar contents at the left: a `Sidebar` with its header, groups of items and footer. On
   * a phone, with `hasPhoneLayout`, it is the tab bar at the bottom of the screen (its items marked
   * `isTab`, then the Menu tab) and the menu the Menu tab opens.
   */
  sidebar: ReactNode;
  /**
   * Whether the app takes a phone's shape on a window narrower than a tablet (48rem): the top
   * bar, the tab bar and its menu, a narrower page gutter, and every dialog a sheet from the
   * bottom edge. Off by default, as for an owner tool, whose narrow window shows less of the same
   * layout. A dialog keeps the shape it opened in until it closes, even if the window crosses the
   * width.
   */
  hasPhoneLayout?: boolean;
  /**
   * What the top bar shows on a phone, with `hasPhoneLayout`, such as the brand and an icon button
   * that opens a search; no top bar without it. The bar lays them out in a row; a margin such as
   * `ms-auto` sends one to the end.
   */
  topBar?: ReactNode;
  /**
   * The app's controls at the end of every page's first row, opposite its trail, such as a search
   * field. With `hasPhoneLayout`, `Page` shows them from a tablet's width up only, and the top bar
   * holds the app's controls on a phone.
   */
  pageActions?: ReactNode;
  /**
   * The word on the Menu tab on a phone, and the menu's title. `Messages`' `appShell.menuLabel`
   * ("Menu") unless given.
   */
  menuLabel?: string;
  /**
   * The name of the menu's close control. `Messages`' `appShell.menuCloseLabel` ("Close") unless
   * given.
   */
  menuCloseLabel?: string;
  /** The page, rendered in the scrolling main area, such as the router's outlet. */
  children: ReactNode;
  /** The name of the side panel's close control, such as "Close". */
  panelCloseLabel: string;
  /**
   * The notification area, such as a `ToastRegion`. The side panel sets `--side-panel-offset` on
   * the document's root element to the room it takes (none while closed), where it reaches the
   * toast region React Aria renders into the document's body, so the area can stand clear of it:
   * `className='right-[calc(var(--side-panel-offset,0px)+1rem)]'`.
   */
  notifications?: ReactNode;
  /**
   * What stands under every page while the person moves between them, such as a `SelectionTray`. It
   * takes its room from the page, so it covers none of it, and none while it is empty; on a phone it
   * stands above the tab bar. The shell sets `--tray-offset` on the document's root element to the
   * room it takes at the bottom of the window, which a `ToastRegion` stands clear of by itself.
   */
  tray?: ReactNode;
};

/**
 * The one application shell, rendered once above every page: the sidebar, the scrolling main area,
 * the side panel at the right edge, and the notification area. It holds the side panel's state, so
 * every page can show content in the panel (`useSidePanel`) for help, an item's details, or the form
 * that adds or edits one item. No page renders a shell of its own.
 *
 * With `hasPhoneLayout`, below a tablet's width (48rem, 768 pixels), as on a phone, the sidebar
 * leaves the row, and the shell takes a phone app's shape: the app's `topBar` over the page, and a
 * tab bar at the bottom of the screen with the sidebar's items marked `isTab`, the app's main
 * places, and a Menu tab after them. The Menu tab opens the whole sidebar as a sheet from the
 * bottom; following a link in it, its close control, Escape or a swipe down closes it, and so does
 * widening the window until the sidebar stands beside the page. The shell holds this one
 * classification, which the page, its header and every dialog inside it read.
 */
export const AppShell = ({ children, ...layout }: AppShellProps) => (
  <SidePanelProvider>
    <ShellLayout {...layout}>{children}</ShellLayout>
  </SidePanelProvider>
);
