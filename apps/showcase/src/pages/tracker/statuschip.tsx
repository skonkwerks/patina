import { Chip } from '@skonkwerks/patina';

import { type ProjectStatus, projectStatuses } from '../../lib/projects.js';

/** A project's status, in its words and its tone, wherever the tracker shows it. */
export const StatusChip = ({ status }: { status: ProjectStatus }) => (
  <Chip tone={projectStatuses[status].tone}>
    {projectStatuses[status].label}
  </Chip>
);
