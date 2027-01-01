'use client';

import type { ReactNode } from 'react';

import { useMessages } from '../../internal/messages.js';
import { PageActionsContext } from '../../internal/pageactions.js';
import { PhoneLayoutContext, usePhoneLayout } from '../../internal/phone.js';
import { SidebarPlacementContext } from '../../internal/sidebarplacement.js';
import { SidePanel } from '../sidepanel/index.js';
import MenuTab from './menutab.js';
import { appShellStyles } from './styles.js';
import { publishTrayOffset } from './trayoffset.js';

type ShellLayoutProps = {
  sidebar: ReactNode;
  children: ReactNode;
  panelCloseLabel: string;
  notifications?: ReactNode;
  tray?: ReactNode;
  hasPhoneLayout?: boolean;
  topBar?: ReactNode;
  pageActions?: ReactNode;
  menuLabel?: string;
  menuCloseLabel?: string;
};

/** The shell's layout, inside the side panel's provider. */
const C = ({
  sidebar,
  children,
  panelCloseLabel,
  notifications,
  tray,
  hasPhoneLayout = false,
  topBar,
  pageActions,
  menuLabel,
  menuCloseLabel,
}: ShellLayoutProps) => {
  const words = useMessages().appShell;
  const menuName = menuLabel ?? words.menuLabel;
  const phone = usePhoneLayout(hasPhoneLayout);
  const styles = appShellStyles({ hasPhoneLayout });
  // The Menu button, last in the bottom bar, which the sidebar renders there.
  const menuTab = (
    <MenuTab
      label={menuName}
      closeLabel={menuCloseLabel ?? words.menuCloseLabel}
    >
      {sidebar}
    </MenuTab>
  );
  // The top bar and the tab bar are there on a phone alone, so the sidebar is not drawn twice from
  // a tablet's width up, and widening the window takes the tab bar away, its open menu with it.
  return (
    <PhoneLayoutContext value={phone}>
      <div className={styles.root()}>
        {phone.isPhone && topBar !== undefined && (
          <header className={styles.topBar()}>{topBar}</header>
        )}
        <div className={styles.sidebar()}>{sidebar}</div>
        <div className={styles.column()}>
          <PageActionsContext value={pageActions}>
            <main className={styles.main()}>{children}</main>
          </PageActionsContext>
          {tray !== undefined && (
            <div ref={publishTrayOffset} className={styles.tray()}>
              {tray}
            </div>
          )}
        </div>
        {phone.isPhone && (
          <div className={styles.tabBar()}>
            <SidebarPlacementContext value={{ kind: 'tabs', menuTab }}>
              {sidebar}
            </SidebarPlacementContext>
          </div>
        )}
        <SidePanel closeLabel={panelCloseLabel} />
        {notifications}
      </div>
    </PhoneLayoutContext>
  );
};

C.displayName = 'ShellLayout';
export default C;
