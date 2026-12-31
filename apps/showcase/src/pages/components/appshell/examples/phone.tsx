import { IconClick, IconPhoto, IconTable } from '@tabler/icons-react';
import { useState } from 'react';
import { RouterProvider } from 'react-aria-components';

import {
  AppShell,
  Page,
  Sidebar,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
} from '@skonkwerks/patina';

const PhoneStudio = () => {
  const [route, setRoute] = useState('/components/actions');
  const [isCollapsed, setIsCollapsed] = useState(false);
  // An application passes the path and navigation function of its router.
  return (
    <RouterProvider navigate={setRoute}>
      <AppShell
        panelCloseLabel='Close'
        hasPhoneLayout
        topBar={<strong>Studio</strong>}
        sidebar={
          <Sidebar
            aria-label='Main'
            selectedRoute={route}
            isCollapsed={isCollapsed}
            onCollapsedChange={setIsCollapsed}
            collapseLabel='Collapse sidebar'
            expandLabel='Expand sidebar'
            header={
              <SidebarHeader
                brand={<strong>Studio</strong>}
                mark={<strong aria-label='Studio'>S</strong>}
              />
            }
          >
            <SidebarGroup id='library' title='Library'>
              <SidebarItem
                href='/components/actions'
                icon={<IconClick aria-hidden />}
                label='Actions'
                isTab
              />
              <SidebarItem
                href='/components/collections'
                icon={<IconTable aria-hidden />}
                label='Collections'
                count='(5)'
                isTab
              />
            </SidebarGroup>
            <SidebarGroup id='content' title='Content'>
              <SidebarItem
                href='/components/media'
                icon={<IconPhoto aria-hidden />}
                label='Media'
                alert={{ tone: 'warning', label: 'Needs attention' }}
              />
            </SidebarGroup>
          </Sidebar>
        }
      >
        <Page title='Welcome' breadcrumbs={<span>Studio</span>}>
          <p>The current path is {route}.</p>
        </Page>
      </AppShell>
    </RouterProvider>
  );
};
PhoneStudio.displayName = 'PhoneStudio';

export default PhoneStudio;
