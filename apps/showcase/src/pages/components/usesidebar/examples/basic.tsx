import { IconClick, IconPhoto, IconTable } from '@tabler/icons-react';
import { useState } from 'react';
import { RouterProvider } from 'react-aria-components';

import {
  Sidebar,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  useSidebar,
} from '@skonkwerks/patina';

const ConnectionStatus = () => {
  const { isCollapsed } = useSidebar();
  return <span className={isCollapsed ? 'sr-only' : 'text-sm'}>Connected</span>;
};
ConnectionStatus.displayName = 'ConnectionStatus';

const NavigationWithStatus = () => {
  const [route, setRoute] = useState('/components/actions');
  const [isCollapsed, setIsCollapsed] = useState(false);
  // An application passes the path and navigation function of its router.
  return (
    <RouterProvider navigate={setRoute}>
      <div className='flex h-full'>
        <Sidebar
          aria-label='Main'
          selectedRoute={route}
          isCollapsed={isCollapsed}
          onCollapsedChange={setIsCollapsed}
          collapseLabel='Collapse sidebar'
          expandLabel='Expand sidebar'
          footer={<ConnectionStatus />}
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
            />
            <SidebarItem
              href='/components/collections'
              icon={<IconTable aria-hidden />}
              label='Collections'
              count='(5)'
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
      </div>
    </RouterProvider>
  );
};
NavigationWithStatus.displayName = 'NavigationWithStatus';

export default NavigationWithStatus;
