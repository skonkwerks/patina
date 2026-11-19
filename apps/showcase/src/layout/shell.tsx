import { Outlet } from '@tanstack/react-router';

import { AppShell, ToastRegion } from '@skonkwerks/patina';

import { useFocusAfterNavigation } from '../hooks/navigationfocus.js';
import { ProjectsProvider } from '../hooks/projects/provider.js';
import { SettingsProvider } from '../hooks/settings/provider.js';
import { Navigation } from './navigation.js';

/** The site's one shell, around every page: the sidebar, the page, the side panel and the toasts. */
const Shell = () => {
  useFocusAfterNavigation();
  return (
    <AppShell
      sidebar={<Navigation />}
      panelCloseLabel='Close'
      notifications={
        <ToastRegion className='right-[calc(var(--side-panel-offset,0px)+1rem)]' />
      }
    >
      <ProjectsProvider>
        <SettingsProvider>
          <Outlet />
        </SettingsProvider>
      </ProjectsProvider>
    </AppShell>
  );
};
Shell.displayName = 'Shell';

export default Shell;
