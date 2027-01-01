'use client';

import {
  IconLayoutSidebarLeftCollapse,
  IconLayoutSidebarLeftExpand,
} from '@tabler/icons-react';
import { type ReactNode, use, useId, useState } from 'react';

import { IconButton } from '../../aria/iconbutton/index.js';
import { NavigationTree } from '../../aria/navigationtree/index.js';
import {
  SidebarPlacementContext,
  SidebarRouteContext,
} from '../../internal/sidebarplacement.js';
import { ScrollBars } from '../../scrollbars/bars.js';
import { SidebarContext } from './context.js';
import { sidebarStyles, sidebarTabsStyles } from './styles.js';

export type SidebarProps = {
  /** The accessible name of the navigation, such as "Main". */
  'aria-label': string;
  /**
   * The path of the current page. The item with the same `href` is identified as current. Use the
   * path of the displayed page, not of a pending navigation.
   */
  selectedRoute?: string;
  /** The header, typically a `SidebarHeader`. */
  header?: ReactNode;
  /** `SidebarGroup`s that contain `SidebarItem`s. */
  children: ReactNode;
  /**
   * Controls before the collapse button, such as `ThemeMode`. Use `ms-auto` to align a control to
   * the end.
   */
  footer?: ReactNode;
  /** Whether the sidebar is reduced to icons. */
  isCollapsed: boolean;
  /** Called when the user collapses or expands the sidebar. */
  onCollapsedChange: (isCollapsed: boolean) => void;
  /** The accessible name of the collapse button while the sidebar is expanded. */
  collapseLabel: string;
  /** The accessible name of the collapse button while the sidebar is collapsed. */
  expandLabel: string;
};

/**
 * The main navigation of an application, for the `sidebar` property of `AppShell`. Users can
 * collapse it to icons. In the phone layout of `AppShell`, items with `isTab` are displayed in a
 * tab bar, and all items in a menu.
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
  const [tree, setTree] = useState<HTMLDivElement | null>(null);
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
          ref={setTree}
          aria-label={label}
          selectedRoute={selectedRoute}
          className={styles.tree()}
        >
          {children}
        </NavigationTree>
        <ScrollBars scroller={tree} />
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
