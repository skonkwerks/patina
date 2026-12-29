import { IconMenu2 } from '@tabler/icons-react';
import { type ReactNode, useState } from 'react';
import { Button as AriaButton, DialogTrigger } from 'react-aria-components';

import { useMessages } from '../../internal/messages.js';
import { PageActionsContext } from '../../internal/pageactions.js';
import { PhoneLayoutContext, usePhoneLayout } from '../../internal/phone.js';
import { SidebarPlacementContext } from '../../internal/sidebarplacement.js';
import { sidebarTabsStyles, sidebarTabStyles } from '../sidebar/index.js';
import { SidePanel } from '../sidepanel/index.js';
import MenuSheet from './menusheet.js';
import { appShellStyles } from './styles.js';

type ShellLayoutProps = {
  sidebar: ReactNode;
  children: ReactNode;
  panelCloseLabel: string;
  notifications?: ReactNode;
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
  hasPhoneLayout = false,
  topBar,
  pageActions,
  menuLabel,
  menuCloseLabel,
}: ShellLayoutProps) => {
  const words = useMessages().appShell;
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuName = menuLabel ?? words.menuLabel;
  const phone = usePhoneLayout(hasPhoneLayout);
  // Widening the window past a phone's takes the tab bar, and an open menu with it, away: the menu
  // is closed then, so narrowing the window again does not open it unasked.
  if (!phone.isPhone && isMenuOpen) {
    setIsMenuOpen(false);
  }
  const styles = appShellStyles({ hasPhoneLayout });
  const tabs = sidebarTabsStyles();
  // The Menu tab, last in the tab bar. The trigger ties the menu to it: the tab says it opens the
  // menu and whether it is open, and takes the focus back when the menu closes, even after a tap.
  const menuTab = (
    <DialogTrigger isOpen={isMenuOpen} onOpenChange={setIsMenuOpen}>
      <AriaButton
        className={({ isFocusVisible }) =>
          sidebarTabStyles({ isFocusVisible, isCurrent: isMenuOpen })
        }
      >
        <span className={tabs.icon()}>
          <IconMenu2 aria-hidden />
        </span>
        <span className={tabs.label()}>{menuName}</span>
      </AriaButton>
      <MenuSheet
        isOpen={isMenuOpen}
        onOpenChange={setIsMenuOpen}
        label={menuName}
        closeLabel={menuCloseLabel ?? words.menuCloseLabel}
      >
        {sidebar}
      </MenuSheet>
    </DialogTrigger>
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
        <PageActionsContext value={pageActions}>
          <main className={styles.main()}>{children}</main>
        </PageActionsContext>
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
