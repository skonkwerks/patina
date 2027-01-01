import type { ReactNode } from 'react';

import type { BoardEntry, BoardLayout } from '@skonkwerks/patina';

import LargestBudgets from './charts/budgets.js';
import BurnUp from './charts/burnup.js';
import CycleTime from './charts/cycletime.js';
import Deployments from './charts/deployments.js';
import { Figure } from './charts/figure.js';
import TasksByPriority from './charts/priorities.js';
import BudgetAndProgress from './charts/progress.js';
import TasksByStage from './charts/stages.js';
import ProjectsByStatus from './charts/status.js';
import Throughput from './charts/throughput.js';
import TasksByType from './charts/types.js';
import Workload from './charts/workload.js';

export type DashboardItem = BoardEntry & {
  content: ReactNode;
  /** Whether the content is a chart whose view and zoom controls move to the title bar. */
  isChart: boolean;
};

const chart = (entry: Omit<DashboardItem, 'isChart'>): DashboardItem => ({
  columnSpan: 3,
  rowSpan: 4,
  minRowSpan: 3,
  ...entry,
  isChart: true,
});

const figure = (entry: Omit<DashboardItem, 'isChart'>): DashboardItem => ({
  columnSpan: 2,
  rowSpan: 2,
  ...entry,
  isChart: false,
});

/** Everything the dashboard can show, on the board or in the palette. */
export const dashboardItems: readonly DashboardItem[] = [
  figure({
    id: 'open',
    title: 'Open tasks',
    description: 'Now, and over eight weeks',
    content: (
      <Figure
        label='Now'
        value={88}
        variant='line'
        trend={[257, 234, 202, 196, 164, 139, 121, 88]}
        trendLabel='Fell from 257 to 88 over eight weeks'
      />
    ),
  }),
  figure({
    id: 'completed',
    title: 'Tasks completed',
    description: 'This week, and over eight weeks',
    content: (
      <Figure
        label='This week'
        value={33}
        variant='column'
        trend={[33, 23, 32, 31, 32, 25, 38, 33]}
        trendLabel='33 this week; between 23 and 38 a week over eight weeks'
      />
    ),
  }),
  figure({
    id: 'hours',
    title: 'Hours logged',
    description: 'This week, and over eight weeks',
    content: (
      <Figure
        label='This week'
        value={412}
        variant='area'
        trend={[355, 362, 348, 371, 390, 384, 401, 412]}
        trendLabel='Rose from 355 to 412 over eight weeks'
      />
    ),
  }),
  chart({
    id: 'burnup',
    title: 'Burn-up',
    description: 'Tasks completed against the plan',
    columnSpan: 4,
    content: <BurnUp />,
  }),
  chart({
    id: 'status',
    title: 'Projects by status',
    description: 'A donut of every project',
    columnSpan: 2,
    content: <ProjectsByStatus />,
  }),
  chart({
    id: 'throughput',
    title: 'Tasks completed by team',
    description: 'By week, stacked',
    content: <Throughput />,
  }),
  chart({
    id: 'cycletime',
    title: 'Cycle time',
    description: 'p50 and p95 against the target',
    content: <CycleTime />,
  }),
  chart({
    id: 'deployments',
    title: 'Deployments',
    description: 'A timeline of one morning',
    columnSpan: 6,
    content: <Deployments />,
  }),
  chart({
    id: 'progress',
    title: 'Budget and progress',
    description: 'A scatter plot of every project',
    content: <BudgetAndProgress />,
  }),
  chart({
    id: 'budgets',
    title: 'Largest budgets',
    description: 'Five projects, ranked',
    content: <LargestBudgets />,
  }),
  chart({
    id: 'workload',
    title: 'Workload by team',
    description: 'Open tasks in lanes, and handovers',
    columnSpan: 6,
    content: <Workload />,
  }),
  chart({
    id: 'types',
    title: 'Tasks by type',
    description: 'A pie of completed tasks',
    columnSpan: 2,
    content: <TasksByType />,
  }),
  figure({
    id: 'priorities',
    title: 'Open tasks by priority',
    description: 'The parts of one bar',
    columnSpan: 3,
    content: <TasksByPriority />,
  }),
  figure({
    id: 'stages',
    title: 'Open tasks by stage',
    description: 'A pipeline of three stages',
    columnSpan: 6,
    content: <TasksByStage />,
  }),
];

/** What a visitor starts with. The other items wait in the palette. */
export const firstLayout: BoardLayout = [
  { id: 'open', column: 0, row: 0, columnSpan: 2, rowSpan: 2 },
  { id: 'completed', column: 2, row: 0, columnSpan: 2, rowSpan: 2 },
  { id: 'hours', column: 4, row: 0, columnSpan: 2, rowSpan: 2 },
  { id: 'burnup', column: 0, row: 2, columnSpan: 4, rowSpan: 4 },
  { id: 'status', column: 4, row: 2, columnSpan: 2, rowSpan: 4 },
  { id: 'throughput', column: 0, row: 6, columnSpan: 3, rowSpan: 4 },
  { id: 'cycletime', column: 3, row: 6, columnSpan: 3, rowSpan: 4 },
  { id: 'deployments', column: 0, row: 10, columnSpan: 6, rowSpan: 4 },
  { id: 'progress', column: 0, row: 14, columnSpan: 3, rowSpan: 4 },
  { id: 'budgets', column: 3, row: 14, columnSpan: 3, rowSpan: 4 },
];
