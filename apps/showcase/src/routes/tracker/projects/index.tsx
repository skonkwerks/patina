import { createFileRoute } from '@tanstack/react-router';

import ProjectsPage from '../../../pages/tracker/projects/component.js';

export const Route = createFileRoute('/tracker/projects/')({
  component: ProjectsPage,
});
