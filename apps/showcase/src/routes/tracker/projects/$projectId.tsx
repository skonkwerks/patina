import { createFileRoute } from '@tanstack/react-router';

import ProjectPage from '../../../pages/tracker/projects/project/component.js';

/** The project's tabs: the details, which the address leaves out, or its tasks. */
type ProjectSearch = { tab?: 'tasks' };

export const Route = createFileRoute('/tracker/projects/$projectId')({
  validateSearch: (search: Record<string, unknown>): ProjectSearch =>
    search.tab === 'tasks' ? { tab: 'tasks' } : {},
  component: ProjectPage,
});
