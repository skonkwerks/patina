import { createFileRoute } from '@tanstack/react-router';

import DashboardPage from '../../pages/tracker/dashboard/component.js';

export const Route = createFileRoute('/tracker/dashboard')({
  component: DashboardPage,
});
