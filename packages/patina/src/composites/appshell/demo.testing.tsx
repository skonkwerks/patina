import {
  IconFolder,
  IconListCheck,
  IconServer2,
  IconSettings,
} from '@tabler/icons-react';
import { useState } from 'react';
import { RouterProvider } from 'react-aria-components';

import {
  Breadcrumb,
  BreadcrumbLink,
  Breadcrumbs,
} from '../../aria/breadcrumbs/index.js';
import { Button } from '../../aria/button/index.js';
import {
  Dialog,
  DialogCancel,
  DialogModal,
  DialogTrigger,
} from '../../aria/dialog/index.js';
import { GridList } from '../../aria/gridlist/index.js';
import { Switch } from '../../aria/switch/index.js';
import { TextField } from '../../aria/textfield/index.js';
import { ToastRegion } from '../../aria/toast/index.js';
import { Page } from '../../page/index.js';
import { GridListRow } from '../gridlistrow/index.js';
import { InfoButton } from '../infobutton/index.js';
import { DemoSidebar } from '../sidebar/demo.testing.js';
import { Sidebar, SidebarGroup, SidebarItem } from '../sidebar/index.js';
import { useCloseSidePanelWhenGone, useSidePanel } from '../sidepanel/index.js';
import { EditForm, type Project } from './editform.testing.js';
import { AppShell } from './index.js';

/*
 * For stories only; never built or shipped (`tsconfig.build.json` leaves out `*.testing.tsx`). A small app on
 * the shell: the sidebar contents, a page of projects, its help, and an edit form in the side panel,
 * with a modal drawer opened from the form. `refetchMs` is how long the list takes to be read again
 * after a removal: 0 removes the row with the panel's closing, and more lands the removal later, as
 * a refetch does.
 */

const projects: Project[] = [
  { id: 'alpha', name: 'Alpha' },
  { id: 'beta', name: 'Beta' },
];

/** The page's help, opened in the same panel by its help control, which closes it again. */
const ProjectsHelp = () => {
  const panel = useSidePanel<true>();
  return (
    <>
      <InfoButton
        aria-label='Help with projects'
        aria-expanded={panel.isShowing}
        aria-controls={panel.panelId}
        onPress={(event) =>
          panel.toggle(true, { title: 'Help', trigger: event.target })
        }
      />
      {panel.render(
        <p className='text-sm'>
          A project collects the work for one launch. Edit one to rename it.
        </p>,
      )}
    </>
  );
};

const ProjectsPage = ({ refetchMs }: { refetchMs: number }) => {
  const [isBetaListed, setIsBetaListed] = useState(true);
  const [removedIds, setRemovedIds] = useState<readonly string[]>([]);
  const listed = projects.filter(
    (project) =>
      !removedIds.includes(project.id) &&
      (isBetaListed || project.id !== 'beta'),
  );
  const panel = useSidePanel<Project>();
  const shown = panel.surface;
  useCloseSidePanelWhenGone(
    panel,
    shown !== null && !listed.some((project) => project.id === shown.id),
  );
  return (
    <Page
      breadcrumbs={
        <Breadcrumbs aria-label='Breadcrumbs'>
          <Breadcrumb>
            <BreadcrumbLink href='#'>Home</BreadcrumbLink>
          </Breadcrumb>
          <Breadcrumb>
            <BreadcrumbLink>Projects</BreadcrumbLink>
          </Breadcrumb>
        </Breadcrumbs>
      }
      title='Projects'
      info={<ProjectsHelp />}
      actions={
        // Stands for a removal made elsewhere, which closes a panel showing the removed project.
        <Switch isSelected={isBetaListed} onChange={setIsBetaListed}>
          Beta is listed
        </Switch>
      }
    >
      <GridList
        aria-label='Projects'
        emptyState={{
          title: 'No projects',
          description: 'Projects you add appear here.',
        }}
      >
        {listed.map((project) => (
          <GridListRow
            key={project.id}
            id={project.id}
            title={project.name}
            actions={
              <Button
                size='sm'
                aria-label={`Edit ${project.name}`}
                onPress={(event) =>
                  panel.open(project, {
                    title: `Edit ${project.name}`,
                    trigger: event.target,
                  })
                }
              >
                Edit
              </Button>
            }
          />
        ))}
      </GridList>
      {shown !== null &&
        panel.render(
          <EditForm
            key={shown.id}
            project={shown}
            onDone={() => panel.close()}
            onRemoved={() => {
              panel.close({ isOpenerRemoved: true });
              const removeRow = () =>
                setRemovedIds((ids) => [...ids, shown.id]);
              if (refetchMs === 0) {
                removeRow();
              } else {
                window.setTimeout(removeRow, refetchMs);
              }
            }}
          />,
        )}
    </Page>
  );
};

export const Shell = ({ refetchMs = 0 }: { refetchMs?: number }) => (
  <div className='h-[34rem]'>
    <AppShell
      sidebar={<DemoSidebar />}
      panelCloseLabel='Close'
      notifications={
        <ToastRegion className='right-[calc(var(--side-panel-offset,0px)+1rem)]' />
      }
    >
      <ProjectsPage refetchMs={refetchMs} />
    </AppShell>
  </div>
);

/** Each place of the phone demo, by its route. */
const PLACES: Readonly<Record<string, string>> = {
  '/projects': 'Projects',
  '/jobs': 'Jobs',
  '/nodes': 'Nodes',
  '/settings': 'Settings',
};

/**
 * The shell as a phone shows it (`hasPhoneLayout`, unless turned off for an owner tool), with the
 * route held above it, as an app's router holds it, since the shell draws the sidebar in more than
 * one place: the column (from a tablet's width up), the tab bar, and the Menu. All projects (the
 * tab "Projects"), Jobs (with its count) and Nodes are tabs; Settings is in the Menu alone. The page actions are a
 * search, which a phone leaves out, and the page has a dialog to open.
 */
export const PhoneShell = ({
  hasPhoneLayout = true,
}: {
  hasPhoneLayout?: boolean;
}) => {
  const [route, setRoute] = useState('/projects');
  const [isCollapsed, setIsCollapsed] = useState(false);
  const place = PLACES[route] ?? 'Projects';
  return (
    <div className='h-dvh'>
      <RouterProvider navigate={setRoute}>
        <AppShell
          hasPhoneLayout={hasPhoneLayout}
          topBar={<span className='font-semibold'>Studio</span>}
          pageActions={<Button size='sm'>Search</Button>}
          panelCloseLabel='Close'
          sidebar={
            <Sidebar
              aria-label='Main'
              selectedRoute={route}
              isCollapsed={isCollapsed}
              onCollapsedChange={setIsCollapsed}
              collapseLabel='Collapse sidebar'
              expandLabel='Expand sidebar'
            >
              <SidebarGroup id='workspace' title='Workspace'>
                <SidebarItem
                  href='/projects'
                  icon={<IconFolder aria-hidden />}
                  label='All projects'
                  tabLabel='Projects'
                  isTab
                />
                <SidebarItem
                  href='/jobs'
                  icon={<IconListCheck aria-hidden />}
                  label='Jobs'
                  count='(3)'
                  isTab
                />
                <SidebarItem
                  href='/nodes'
                  icon={<IconServer2 aria-hidden />}
                  label='Nodes'
                  isTab
                />
                <SidebarItem
                  href='/settings'
                  icon={<IconSettings aria-hidden />}
                  label='Settings'
                />
              </SidebarGroup>
            </Sidebar>
          }
        >
          <Page
            title={place}
            breadcrumbs={
              <Breadcrumbs aria-label='Breadcrumbs'>
                <Breadcrumb>
                  <BreadcrumbLink>{place}</BreadcrumbLink>
                </Breadcrumb>
              </Breadcrumbs>
            }
          >
            <p className='text-sm'>The {place.toLowerCase()} page.</p>
            <DialogTrigger>
              <Button>Rename</Button>
              <DialogModal>
                <Dialog title='Rename' closeLabel='Close'>
                  <TextField label='Name' />
                  <DialogCancel>Cancel</DialogCancel>
                </Dialog>
              </DialogModal>
            </DialogTrigger>
          </Page>
        </AppShell>
      </RouterProvider>
    </div>
  );
};
