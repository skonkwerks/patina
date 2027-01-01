import { CartesianChart } from '@skonkwerks/patina';

import { useProjects } from '../../../../hooks/projects/hook.js';

const thousands = (dollars: number) =>
  `$${String(Math.round(dollars / 1000))}k`;

/** The five largest budgets, as bars, which leave room for the names. */
const LargestBudgets = () => {
  const largest = [...useProjects()]
    .sort((a, b) => b.budget - a.budget)
    .slice(0, 5);
  return (
    <CartesianChart
      aria-label='Largest budgets'
      isFullHeight
      series={[
        {
          type: 'column',
          name: 'Budget',
          data: largest.map(({ budget }) => budget),
        },
      ]}
      isInverted
      xAxis={{ type: 'category', categories: largest.map(({ name }) => name) }}
      yAxis={{ valueFormatter: thousands }}
      emptyState='No projects'
    />
  );
};
LargestBudgets.displayName = 'LargestBudgets';

export default LargestBudgets;
