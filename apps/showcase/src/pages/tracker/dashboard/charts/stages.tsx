import { Pipeline } from '@skonkwerks/patina';

/** The open tasks at each stage of the work. */
const TasksByStage = () => (
  <Pipeline
    aria-label='Open tasks by stage'
    stages={[
      { id: 'ready', label: 'Ready', value: 52 },
      { id: 'progress', label: 'In progress', value: 23 },
      { id: 'review', label: 'In review', value: 13 },
    ]}
  />
);
TasksByStage.displayName = 'TasksByStage';

export default TasksByStage;
