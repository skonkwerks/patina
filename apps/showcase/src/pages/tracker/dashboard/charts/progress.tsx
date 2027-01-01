import { CartesianChart } from '@skonkwerks/patina';

import { useProjects } from '../../../../hooks/projects/hook.js';
import { projectStatuses, statusOrder } from '../../../../lib/projects.js';

const thousands = (dollars: number) =>
  `$${String(Math.round(dollars / 1000))}k`;

/** Each project by how far it is and what it costs, a symbol for each status. */
const BudgetAndProgress = () => {
  const projects = useProjects();
  return (
    <CartesianChart
      aria-label='Budget and progress'
      isFullHeight
      series={statusOrder.map((status) => ({
        type: 'scatter' as const,
        name: projectStatuses[status].label,
        data: projects
          .filter((project) => project.status === status)
          .map(({ progress, budget }) => ({ x: progress, y: budget })),
      }))}
      xAxis={{
        title: 'Progress',
        min: 0,
        max: 100,
        valueFormatter: (percent) => `${String(percent)}%`,
      }}
      yAxis={{ title: 'Budget', min: 0, valueFormatter: thousands }}
      emptyState='No projects'
    />
  );
};
BudgetAndProgress.displayName = 'BudgetAndProgress';

export default BudgetAndProgress;
