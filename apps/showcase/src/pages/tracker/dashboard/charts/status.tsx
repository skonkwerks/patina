import { PieChart } from '@skonkwerks/patina';

import { useProjects } from '../../../../hooks/projects/hook.js';
import {
  countByStatus,
  projectStatuses,
  statusOrder,
} from '../../../../lib/projects.js';

/** The projects in each status, as the Projects page lists them. */
const ProjectsByStatus = () => {
  const projects = useProjects();
  const counts = countByStatus(projects);
  return (
    <PieChart
      aria-label='Projects by status'
      isFullHeight
      series={{
        type: 'donut',
        name: 'Projects',
        data: statusOrder.map((status) => ({
          id: status,
          name: projectStatuses[status].label,
          y: counts[status],
        })),
      }}
      segmentTitle={() => ''}
      innerAreaTitle={String(projects.length)}
      innerAreaDescription='projects'
      emptyState='No projects'
    />
  );
};
ProjectsByStatus.displayName = 'ProjectsByStatus';

export default ProjectsByStatus;
