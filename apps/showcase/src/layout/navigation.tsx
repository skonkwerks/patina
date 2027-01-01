import {
  IconAppWindow,
  IconCalendar,
  IconCalendarTime,
  IconChartBar,
  IconClick,
  IconCode,
  IconColorSwatch,
  IconForms,
  IconHome,
  IconInfoCircle,
  IconLayoutDashboard,
  IconLayoutNavbar,
  IconListDetails,
  IconPhoto,
  IconSelect,
  IconSettings,
  IconStack2,
  IconTable,
  IconTextSize,
  IconUsers,
} from '@tabler/icons-react';
import { useRouterState } from '@tanstack/react-router';
import type { ReactNode } from 'react';

import {
  BUILT_IN_THEMES,
  Link,
  Sidebar,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  ThemeMode,
  ThemePicker,
} from '@skonkwerks/patina';

import { PatinaMark } from '../components/brand/mark.js';
import { PatinaWordmark } from '../components/brand/wordmark.js';
import { useStoredPreference } from '../hooks/storedpreference.js';
import { useThemeMode, useThemeName } from '../hooks/theme.js';
import { componentDocs } from '../lib/docs/registry.js';
import { galleryGroups } from '../lib/gallery.js';
import { isBoolean } from '../lib/preference.js';

/** Each gallery page's icon, by its address. */
const galleryIcons: Record<(typeof galleryGroups)[number]['href'], ReactNode> =
  {
    '/components/actions': <IconClick aria-hidden />,
    '/components/text': <IconTextSize aria-hidden />,
    '/components/choices': <IconSelect aria-hidden />,
    '/components/dates': <IconCalendar aria-hidden />,
    '/components/timerange': <IconCalendarTime aria-hidden />,
    '/components/colors': <IconColorSwatch aria-hidden />,
    '/components/forms': <IconForms aria-hidden />,
    '/components/collections': <IconTable aria-hidden />,
    '/components/navigation': <IconLayoutNavbar aria-hidden />,
    '/components/overlays': <IconAppWindow aria-hidden />,
    '/components/status': <IconInfoCircle aria-hidden />,
    '/components/dashboard': <IconChartBar aria-hidden />,
    '/components/people': <IconUsers aria-hidden />,
    '/components/media': <IconPhoto aria-hidden />,
    '/components/hooks': <IconCode aria-hidden />,
  };

/** The site's sidebar: the sample app's pages, then the gallery's, with the theme mode at its foot. */
export const Navigation = () => {
  // The page shown: the router's resolved location, which moves once the new page has loaded and
  // rendered, not when a navigation starts. The sidebar marks it, and on a phone closes its menu
  // when it changes, after the router has put the page's scroll positions back.
  const pathname = useRouterState({
    select: (state) => (state.resolvedLocation ?? state.location).pathname,
  });
  const [isCollapsed, setIsCollapsed] = useStoredPreference(
    'patina.sidebar.collapsed',
    false,
    isBoolean,
  );
  const { mode, changeMode } = useThemeMode();
  const { theme, changeTheme } = useThemeName();
  return (
    <Sidebar
      aria-label='Main'
      selectedRoute={pathname}
      isCollapsed={isCollapsed}
      onCollapsedChange={setIsCollapsed}
      collapseLabel='Collapse sidebar'
      expandLabel='Expand sidebar'
      header={
        <SidebarHeader
          brand={
            <Link
              href='/'
              aria-label='Patina'
              className='flex items-center gap-2.5'
            >
              <PatinaMark className='text-surface-foreground h-7 w-auto' />
              <PatinaWordmark className='text-surface-foreground h-5 w-auto' />
            </Link>
          }
          mark={
            <Link href='/' aria-label='Patina'>
              <PatinaMark className='text-surface-foreground h-7 w-auto' />
            </Link>
          }
        />
      }
      footer={
        <>
          <ThemePicker
            aria-label='Color theme'
            className='ms-auto'
            themes={BUILT_IN_THEMES}
            theme={theme}
            onThemeChange={changeTheme}
            hasSwatches
          />
          <ThemeMode
            aria-label='Light or dark'
            mode={mode}
            onModeChange={changeMode}
            systemLabel='System'
            lightLabel='Light'
            darkLabel='Dark'
          />
        </>
      }
    >
      <SidebarGroup id='site' title='Patina'>
        <SidebarItem
          href='/'
          icon={<IconHome aria-hidden />}
          label='Home'
          isTab
        />
      </SidebarGroup>
      <SidebarGroup id='sample' title='Sample app'>
        <SidebarItem
          href='/tracker'
          icon={<IconLayoutDashboard aria-hidden />}
          label='Overview'
          isTab
          tabLabel='Sample app'
        />
        <SidebarItem
          href='/tracker/projects'
          icon={<IconListDetails aria-hidden />}
          label='Projects'
          isCurrentSection={pathname.startsWith('/tracker/projects/')}
        />
        <SidebarItem
          href='/tracker/settings'
          icon={<IconSettings aria-hidden />}
          label='Settings'
        />
      </SidebarGroup>
      <SidebarGroup id='components' title='Components'>
        <SidebarItem
          href='/components'
          icon={<IconStack2 aria-hidden />}
          label='All components'
          isTab
          tabLabel='Components'
        />
        {galleryGroups.map((group) => (
          <SidebarItem
            key={group.href}
            href={group.href}
            icon={galleryIcons[group.href]}
            label={group.title}
            isCurrentSection={componentDocs.some(
              (doc) =>
                doc.group === group.href &&
                pathname === `/components/${doc.slug}`,
            )}
          />
        ))}
      </SidebarGroup>
    </Sidebar>
  );
};
