import { Outlet } from '@tanstack/react-router';

import { AppShell, Link, ToastRegion } from '@skonkwerks/patina';

import { PatinaMark } from '../components/brand/mark.js';
import { PatinaWordmark } from '../components/brand/wordmark.js';
import { useFocusAfterNavigation } from '../hooks/navigationfocus.js';
import { ProjectsProvider } from '../hooks/projects/provider.js';
import { SettingsProvider } from '../hooks/settings/provider.js';
import { CompareProvider } from '../pages/components/media/compareprovider.js';
import { CompareTray } from '../pages/components/media/comparetray.js';
import { HeaderSearch } from './headersearch.js';
import { Navigation } from './navigation.js';
import { PhoneSearch } from './search.js';

/**
 * The site's one shell, around every page: the sidebar, the page, the side panel and the toasts;
 * the search for a component opposite every page's trail, and, on a phone, the brand and the search
 * in the top bar.
 */
const Shell = () => {
  useFocusAfterNavigation();
  return (
    <CompareProvider>
      <AppShell
        tray={<CompareTray />}
        hasPhoneLayout
        sidebar={<Navigation />}
        topBar={
          <>
            <Link
              href='/'
              aria-label='Patina'
              className='flex items-center gap-2'
            >
              <PatinaMark className='text-surface-foreground h-6 w-auto' />
              <PatinaWordmark className='text-surface-foreground h-4 w-auto' />
            </Link>
            <PhoneSearch />
          </>
        }
        pageActions={<HeaderSearch />}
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
    </CompareProvider>
  );
};
Shell.displayName = 'Shell';

export default Shell;
