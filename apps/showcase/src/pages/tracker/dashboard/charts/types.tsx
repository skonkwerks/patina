import { PieChart } from '@skonkwerks/patina';

/** What kind of work the completed tasks were. */
const TasksByType = () => (
  <PieChart
    aria-label='Tasks by type'
    isFullHeight
    series={{
      type: 'pie',
      name: 'Tasks',
      data: [
        { id: 'feature', name: 'Feature', y: 171 },
        { id: 'fix', name: 'Fix', y: 96 },
        { id: 'maintenance', name: 'Maintenance', y: 75 },
      ],
    }}
    segmentTitle={() => ''}
    emptyState='No tasks completed'
  />
);
TasksByType.displayName = 'TasksByType';

export default TasksByType;
