import { IconPencil, IconPlus } from '@tabler/icons-react';
import { useState } from 'react';
import { useLocale } from 'react-aria-components';

import {
  Button,
  Cell,
  CollectionPreferences,
  type CollectionPreferencesValue,
  Column,
  IconButton,
  Link,
  Page,
  Pagination,
  ProgressBar,
  PropertyFilter,
  type PropertyFilterProperty,
  Row,
  showToast,
  Table,
  TableBody,
  TableHeader,
  useCloseSidePanelWhenGone,
  useCollection,
  useSidePanel,
} from '@skonkwerks/patina';

import {
  useProjects,
  useProjectsDispatch,
} from '../../../hooks/projects/hook.js';
import { Trail } from '../../../layout/trail.js';
import {
  type Project,
  type ProjectDraft,
  projectStatuses,
} from '../../../lib/projects.js';
import { StatusChip } from '../statuschip.js';
import DeleteProject from './deleteproject.js';
import { ProjectForm } from './projectform.js';

/** What the side panel shows: a new project's form, or the form of the project it names. */
type Surface = { kind: 'new' } | { kind: 'edit'; projectId: string };

const blankProject: ProjectDraft = {
  name: '',
  lead: '',
  status: 'onTrack',
  due: '2026-12-31',
  progress: 0,
  budget: 10000,
  summary: '',
};

const statusOptions = Object.entries(projectStatuses).map(
  ([value, { label }]) => ({ value, label }),
);

/** A made-up id for a new project: its name in lowercase letters and digits, and a short suffix. */
const newProjectId = (name: string) =>
  `${name.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'project'}${crypto.randomUUID().slice(0, 6)}`;

/**
 * The tracker's projects in a table: filters, sort, pages and preferences, a new project's form and
 * a project's edit form in the side panel, and each row's Delete.
 */
const ProjectsPage = () => {
  const projects = useProjects();
  const dispatch = useProjectsDispatch();
  const { locale } = useLocale();
  const [preferences, setPreferences] = useState<CollectionPreferencesValue>({
    pageSize: 10,
    allowsWrapping: false,
    isStriped: false,
    isCompact: false,
  });
  const panel = useSidePanel<Surface>();
  const shown = panel.surface;
  // The project being edited, read from the projects each time, so the form never edits a copy.
  const editing =
    shown?.kind === 'edit'
      ? projects.find((project) => project.id === shown.projectId)
      : undefined;
  useCloseSidePanelWhenGone(
    panel,
    shown?.kind === 'edit' && editing === undefined,
  );
  const budgetFormat = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  });
  const properties: readonly PropertyFilterProperty<keyof Project>[] = [
    { key: 'name', label: 'Name', type: 'text' },
    { key: 'lead', label: 'Lead', type: 'text' },
    { key: 'status', label: 'Status', type: 'enum', options: statusOptions },
    { key: 'due', label: 'Due', type: 'date' },
    {
      key: 'progress',
      label: 'Progress',
      type: 'number',
      formatValue: (value) => `${String(value)}%`,
    },
    {
      key: 'budget',
      label: 'Budget',
      type: 'number',
      formatValue: (value) => budgetFormat.format(value),
    },
    { key: 'summary', label: 'Summary', type: 'text' },
  ];
  const collection = useCollection(projects, {
    emptyState: {
      title: 'No projects',
      description: 'Projects you add appear here.',
    },
    propertyFiltering: { properties },
    sorting: {
      defaultSortDescriptor: { column: 'due', direction: 'ascending' },
    },
    pagination: { pageSize: preferences.pageSize ?? 10 },
  });
  const dueFormat = new Intl.DateTimeFormat(locale, { dateStyle: 'medium' });

  const save = (draft: ProjectDraft) => {
    if (shown?.kind === 'edit') {
      dispatch({ type: 'UPDATE', payload: { id: shown.projectId, draft } });
      showToast({ title: `${draft.name} saved`, tone: 'success' });
    } else {
      dispatch({
        type: 'ADD',
        payload: { id: newProjectId(draft.name), ...draft },
      });
      showToast({ title: `${draft.name} added`, tone: 'success' });
    }
    panel.close();
  };

  return (
    <Page
      breadcrumbs={
        <Trail
          crumbs={[
            { label: 'Sample app', href: '/tracker' },
            { label: 'Projects' },
          ]}
        />
      }
      title='Projects'
      count={`(${String(projects.length)})`}
      description='Every project the team runs'
      actions={
        <Button
          variant='solid'
          tone='primary'
          onPress={(event) =>
            panel.open(
              { kind: 'new' },
              { title: 'New project', trigger: event.target },
            )
          }
        >
          <IconPlus aria-hidden className='size-4' />
          New project
        </Button>
      }
    >
      <Table
        aria-label='Projects'
        {...collection.tableProps}
        isStriped={preferences.isStriped}
        isCompact={preferences.isCompact}
        allowsWrapping={preferences.allowsWrapping}
        filter={
          <PropertyFilter
            label='Filter projects'
            placeholder='Name, status or due date'
            {...collection.propertyFilterProps}
          />
        }
        pagination={
          <Pagination
            aria-label='Projects pages'
            {...collection.paginationProps}
          />
        }
        preferences={
          <CollectionPreferences
            preferences={preferences}
            onConfirm={setPreferences}
            pageSizeOptions={[10, 20, 50]}
          />
        }
      >
        <TableHeader>
          <Column id='name' isRowHeader allowsSorting>
            Name
          </Column>
          <Column id='lead' allowsSorting>
            Lead
          </Column>
          <Column id='status'>Status</Column>
          <Column id='due' allowsSorting>
            Due
          </Column>
          <Column id='progress' allowsSorting>
            Progress
          </Column>
          <Column id='budget' allowsSorting align='end'>
            Budget
          </Column>
          <Column id='actions' align='end'>
            Actions
          </Column>
        </TableHeader>
        <TableBody items={collection.items}>
          {(project) => (
            <Row id={project.id}>
              <Cell>
                <Link href={`/tracker/projects/${project.id}`}>
                  {project.name}
                </Link>
              </Cell>
              <Cell>{project.lead}</Cell>
              <Cell>
                <StatusChip status={project.status} />
              </Cell>
              <Cell>
                {dueFormat.format(new Date(`${project.due}T00:00:00`))}
              </Cell>
              <Cell>
                <ProgressBar
                  aria-label={`Progress of ${project.name}`}
                  value={project.progress}
                  className='w-28'
                />
              </Cell>
              <Cell align='end'>{budgetFormat.format(project.budget)}</Cell>
              <Cell align='end'>
                <div className='flex justify-end gap-1'>
                  <IconButton
                    aria-label={`Edit ${project.name}`}
                    onPress={(event) =>
                      panel.open(
                        { kind: 'edit', projectId: project.id },
                        {
                          title: `Edit ${project.name}`,
                          trigger: event.target,
                        },
                      )
                    }
                  >
                    <IconPencil aria-hidden className='size-4' />
                  </IconButton>
                  <DeleteProject project={project} />
                </div>
              </Cell>
            </Row>
          )}
        </TableBody>
      </Table>
      {shown?.kind === 'new' &&
        panel.render(
          <ProjectForm
            key='new'
            initial={blankProject}
            isNew
            saveLabel='Add project'
            onSaved={save}
            onCancel={() => panel.close()}
          />,
        )}
      {editing !== undefined &&
        panel.render(
          // Keyed by the project, so the form of another project mounts afresh.
          <ProjectForm
            key={editing.id}
            initial={editing}
            isNew={false}
            saveLabel='Save'
            onSaved={save}
            onCancel={() => panel.close()}
          />,
        )}
    </Page>
  );
};
ProjectsPage.displayName = 'ProjectsPage';

export default ProjectsPage;
