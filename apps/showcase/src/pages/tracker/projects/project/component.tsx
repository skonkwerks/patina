import { IconPencil } from '@tabler/icons-react';
import { useNavigate, useParams, useSearch } from '@tanstack/react-router';
import { useLocale } from 'react-aria-components';

import {
  Button,
  Chip,
  GridList,
  GridListRow,
  Page,
  ProgressBar,
  PropertyList,
  showToast,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  useSidePanel,
} from '@skonkwerks/patina';

import { NotFoundPage } from '../../../../features/notfoundpage.js';
import {
  useProjects,
  useProjectsDispatch,
} from '../../../../hooks/projects/hook.js';
import { Trail } from '../../../../layout/trail.js';
import {
  type Project,
  type ProjectDraft,
  projectStatuses,
} from '../../../../lib/projects.js';
import { StatusChip } from '../../statuschip.js';
import { ProjectForm } from '../projectform.js';

/** Made-up tasks for a project: the first `done` of them finished, by its progress. */
const tasksOf = (project: Project) => {
  const titles = [
    'Write the brief',
    'Agree the scope',
    'Build the first version',
    'Test with five people',
    'Launch',
  ];
  const done = Math.round((project.progress / 100) * titles.length);
  return titles.map((title, index) => ({
    id: `${project.id}-${String(index)}`,
    title,
    isDone: index < done,
  }));
};

/** One project's page: its properties and its tasks, and its edit form in the side panel. */
const ProjectPage = () => {
  const { projectId } = useParams({ from: '/tracker/projects/$projectId' });
  const projects = useProjects();
  const dispatch = useProjectsDispatch();
  const { tab = 'details' } = useSearch({
    from: '/tracker/projects/$projectId',
  });
  const navigate = useNavigate({ from: '/tracker/projects/$projectId' });
  const { locale } = useLocale();
  const panel = useSidePanel<true>();
  const project = projects.find((candidate) => candidate.id === projectId);

  if (project === undefined) {
    return (
      <NotFoundPage
        crumbs={[
          { label: 'Sample app', href: '/tracker' },
          { label: 'Projects', href: '/tracker/projects' },
          { label: 'No page here' },
        ]}
      />
    );
  }

  const status = projectStatuses[project.status];
  const due = new Intl.DateTimeFormat(locale, { dateStyle: 'long' }).format(
    new Date(`${project.due}T00:00:00`),
  );
  const budget = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(project.budget);
  const save = (draft: ProjectDraft) => {
    dispatch({ type: 'UPDATE', payload: { id: project.id, draft } });
    showToast({ title: `${draft.name} saved`, tone: 'success' });
    panel.close();
  };

  return (
    <Page
      breadcrumbs={
        <Trail
          crumbs={[
            { label: 'Sample app', href: '/tracker' },
            { label: 'Projects', href: '/tracker/projects' },
            { label: project.name },
          ]}
        />
      }
      title={project.name}
      badges={<StatusChip status={project.status} />}
      actions={
        <Button
          onPress={(event) =>
            panel.open(true, {
              title: `Edit ${project.name}`,
              trigger: event.target,
            })
          }
        >
          <IconPencil aria-hidden className='size-4' />
          Edit
        </Button>
      }
    >
      <Tabs
        selectedKey={tab}
        onSelectionChange={(key) =>
          // The tab is held in the address, so Back and Forward move between tabs.
          void navigate({
            search: { tab: key === 'tasks' ? 'tasks' : undefined },
          })
        }
      >
        <TabList aria-label='Project'>
          <Tab id='details'>Details</Tab>
          <Tab id='tasks'>Tasks</Tab>
        </TabList>
        <TabPanel id='details'>
          <PropertyList
            emptyValue='None'
            items={[
              { id: 'summary', label: 'Summary', value: project.summary },
              { id: 'lead', label: 'Lead', value: project.lead },
              { id: 'status', label: 'Status', value: status.label },
              { id: 'due', label: 'Due', value: due },
              { id: 'budget', label: 'Budget', value: budget },
              {
                id: 'progress',
                label: 'Progress',
                value: (
                  <ProgressBar
                    aria-label={`Progress of ${project.name}`}
                    value={project.progress}
                    className='w-48'
                  />
                ),
              },
            ]}
          />
        </TabPanel>
        <TabPanel id='tasks'>
          <GridList
            aria-label={`Tasks of ${project.name}`}
            emptyState={{ title: 'No tasks' }}
          >
            {tasksOf(project).map((task) => (
              <GridListRow
                key={task.id}
                id={task.id}
                title={task.title}
                badges={
                  <Chip tone={task.isDone ? 'success' : 'neutral'}>
                    {task.isDone ? 'Done' : 'Open'}
                  </Chip>
                }
              />
            ))}
          </GridList>
        </TabPanel>
      </Tabs>
      {panel.surface !== null &&
        panel.render(
          <ProjectForm
            initial={project}
            isNew={false}
            saveLabel='Save'
            onSaved={save}
            onCancel={() => panel.close()}
          />,
        )}
    </Page>
  );
};
ProjectPage.displayName = 'ProjectPage';

export default ProjectPage;
