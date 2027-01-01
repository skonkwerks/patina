import { SegmentedBar } from '@skonkwerks/patina';

/** The open tasks by priority, as the parts of one bar. */
const TasksByPriority = () => (
  <SegmentedBar
    aria-label='Open tasks by priority'
    segments={[
      { id: 'urgent', label: 'Urgent', value: 6, tone: 'error' },
      { id: 'high', label: 'High', value: 21, tone: 'warning' },
      { id: 'normal', label: 'Normal', value: 44, tone: 'info' },
      { id: 'low', label: 'Low', value: 17, tone: 'neutral' },
    ]}
  />
);
TasksByPriority.displayName = 'TasksByPriority';

export default TasksByPriority;
