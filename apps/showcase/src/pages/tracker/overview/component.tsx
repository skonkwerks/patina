import { useNavigate } from '@tanstack/react-router';
import { useLocale } from 'react-aria-components';

import {
  Alert,
  Gauge,
  GridList,
  GridListRow,
  Header,
  LinkButton,
  Page,
} from '@skonkwerks/patina';

import { useProjects } from '../../../hooks/projects/hook.js';
import { Trail } from '../../../layout/trail.js';
import {
  countByStatus,
  projectStatuses,
  statusOrder,
} from '../../../lib/projects.js';
import { StatusChip } from '../statuschip.js';

/** The sample tracker's start page: where the projects stand, and the ones that need attention. */
const OverviewPage = () => {
  const projects = useProjects();
  const navigate = useNavigate();
  const { locale } = useLocale();
  const counts = countByStatus(projects);
  const attention = projects.filter(
    (project) => project.status === 'atRisk' || project.status === 'blocked',
  );
  const dueFormat = new Intl.DateTimeFormat(locale, { dateStyle: 'medium' });
  const share = (count: number) =>
    projects.length === 0 ? 0 : Math.round((count / projects.length) * 100);

  return (
    <Page
      breadcrumbs={<Trail crumbs={[{ label: 'Sample app' }]} />}
      title='Overview'
      description='A sample project tracker, built only from Patina'
      actions={
        <LinkButton href='/tracker/projects' variant='solid' tone='primary'>
          See every project
        </LinkButton>
      }
      notice={
        counts.blocked > 0 ? (
          <Alert tone='warning' title={`${String(counts.blocked)} blocked`}>
            Blocked projects wait on a decision. Open one to see what it needs.
          </Alert>
        ) : undefined
      }
    >
      <div className='flex flex-col gap-8 pb-10'>
        <section className='flex flex-col gap-3'>
          <Header
            variant='section'
            title='Where the projects stand'
            description='The share of all projects in each status'
          />
          <div className='flex flex-wrap gap-8'>
            {statusOrder.map((status) => (
              <Gauge
                key={status}
                label={projectStatuses[status].label}
                tone={projectStatuses[status].tone}
                value={share(counts[status])}
                valueLabel={`${String(counts[status])} of ${String(projects.length)} projects`}
              />
            ))}
          </div>
        </section>
        <section className='flex flex-col gap-3'>
          <Header
            variant='section'
            title='Needs attention'
            count={`(${String(attention.length)})`}
            description='Projects at risk or blocked'
          />
          <GridList
            selectionMode='single'
            selectionBehavior='replace'
            aria-label='Projects that need attention'
            emptyState={{
              title: 'Nothing needs attention',
              description: 'Every project is on track or done.',
            }}
            onAction={(id) =>
              void navigate({
                to: '/tracker/projects/$projectId',
                params: { projectId: String(id) },
              })
            }
          >
            {attention.map((project) => (
              <GridListRow
                key={project.id}
                id={project.id}
                title={project.name}
                badges={<StatusChip status={project.status} />}
                metadata={[
                  { id: 'lead', value: project.lead },
                  {
                    id: 'due',
                    value: `Due ${dueFormat.format(new Date(`${project.due}T00:00:00`))}`,
                  },
                ]}
                description={project.summary}
                openAction={{
                  label: `Open ${project.name}`,
                  onPress: () =>
                    void navigate({
                      to: '/tracker/projects/$projectId',
                      params: { projectId: project.id },
                    }),
                }}
              />
            ))}
          </GridList>
        </section>
      </div>
    </Page>
  );
};
OverviewPage.displayName = 'OverviewPage';

export default OverviewPage;
