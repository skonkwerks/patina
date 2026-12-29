import {
  IconLayoutSidebarLeftCollapse,
  IconLayoutSidebarLeftExpand,
} from '@tabler/icons-react';
import { type ReactNode, use, useEffect, useId, useState } from 'react';

import { IconButton } from '../../aria/iconbutton/index.js';
import { NavigationTree } from '../../aria/navigationtree/index.js';
import {
  SidebarPlacementContext,
  SidebarRouteContext,
} from '../../internal/sidebarplacement.js';
import { SidebarContext } from './context.js';
import { sidebarStyles, sidebarTabsStyles } from './styles.js';

export type SidebarProps = {
  /** The navigation's name, such as "Main": the landmark's and the tree's. */
  'aria-label': string;
  /**
   * The path of the page shown; the item whose `href` matches it is the current page, and on a
   * phone the menu closes when it changes. For a router that loads a page before showing it, the
   * page it has resolved, not the one it is loading (in TanStack Router, `resolvedLocation`).
   */
  selectedRoute?: string;
  /** At the top: a `SidebarHeader` with the brand and its compact mark. */
  header?: ReactNode;
  /** The groups of items: `SidebarGroup`s holding `SidebarItem`s. */
  children: ReactNode;
  /**
   * The app's controls at the foot, before the collapse toggle, such as a status and the
   * `ThemeMode`. Their layout is the app's: they sit in a row, and a margin such as `ms-auto` sends
   * one to the end, beside the toggle. A control that must change on the rail reads `useSidebar()`.
   */
  footer?: ReactNode;
  /** Whether the sidebar is the collapsed rail. The app holds it, and remembers it if it wants to. */
  isCollapsed: boolean;
  /** Called with whether the sidebar is now the rail, when the person collapses or expands it. */
  onCollapsedChange: (isCollapsed: boolean) => void;
  /** The collapse toggle's name while the sidebar is open, such as "Collapse sidebar". */
  collapseLabel: string;
  /** The collapse toggle's name on the rail, such as "Expand sidebar". */
  expandLabel: string;
};

/**
 * The sidebar contents for the shell's `sidebar` slot: a `nav` landmark with the header, the groups
 * of items (which scroll when there are many), and the footer row, whose last control collapses
 * the sidebar to a rail of icons and expands it again. The toggle says whether the sidebar is
 * expanded and names the sidebar it controls. The items are one Tab stop, as a collection is: the
 * arrow keys move between them, and Tab leaves for the footer. Everything inside learns whether it
 * is collapsed (`useSidebar`), so the header shows its mark and the items hide their names behind
 * tooltips. In an `AppShell` on a phone the same sidebar is two things: a bar of tabs at the
 * bottom of the screen, its items marked `isTab` (their icons and short names) and the shell's
 * Menu tab after them; and the menu that tab opens, the whole sidebar open whatever `isCollapsed`
 * says, without its header (the brand is the top bar's) or its collapse toggle.
 */
export const Sidebar = ({
  'aria-label': label,
  selectedRoute,
  header,
  children,
  footer,
  isCollapsed,
  onCollapsedChange,
  collapseLabel,
  expandLabel,
}: SidebarProps) => {
  const id = useId();
  const placement = use(SidebarPlacementContext);
  // In the menu, the page changing means the person has gone where they meant to: the menu closes
  // then, as the page shown changes, whether a link in it or the browser's Back changed it. An
  // effect, because the page changes in the app's router, outside the menu's events.
  const [routeAtOpening] = useState(selectedRoute);
  useEffect(() => {
    if (placement?.kind === 'menu' && selectedRoute !== routeAtOpening) {
      placement.close();
    }
  }, [placement, selectedRoute, routeAtOpening]);
  if (placement?.kind === 'tabs') {
    const tabs = sidebarTabsStyles();
    // The tab bar: the items marked as tabs, then the shell's Menu tab; no header, no footer.
    return (
      <SidebarContext value={{ isCollapsed: false }}>
        <SidebarRouteContext value={selectedRoute}>
          <nav aria-label={label} className={tabs.root()}>
            <ul className={tabs.list()}>
              {children}
              <li className={tabs.item()}>{placement.menuTab}</li>
            </ul>
          </nav>
        </SidebarRouteContext>
      </SidebarContext>
    );
  }
  const isInMenu = placement?.kind === 'menu';
  const isRail = isCollapsed && !isInMenu;
  const styles = sidebarStyles({ isCollapsed: isRail, isInMenu });
  const ToggleIcon = isRail
    ? IconLayoutSidebarLeftExpand
    : IconLayoutSidebarLeftCollapse;
  return (
    <SidebarContext value={{ isCollapsed: isRail }}>
      <nav id={id} aria-label={label} className={styles.root()}>
        {/* In the menu the brand is the top bar's, and the menu has its own title. */}
        {!isInMenu && header}
        <NavigationTree
          aria-label={label}
          selectedRoute={selectedRoute}
          className={styles.tree()}
        >
          {children}
        </NavigationTree>
        <div className={styles.footer()}>
          {footer !== undefined && (
            <div className={styles.footerContent()}>{footer}</div>
          )}
          {!isInMenu && (
            <IconButton
              aria-label={isCollapsed ? expandLabel : collapseLabel}
              hasTooltip
              aria-expanded={!isCollapsed}
              aria-controls={id}
              onPress={() => onCollapsedChange(!isCollapsed)}
            >
              <ToggleIcon aria-hidden className={styles.toggleIcon()} />
            </IconButton>
          )}
        </div>
      </nav>
    </SidebarContext>
  );
};
