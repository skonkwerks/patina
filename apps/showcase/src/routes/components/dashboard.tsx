import { createFileRoute } from '@tanstack/react-router';

import DashboardPage from '../../pages/components/dashboard/component.js';

export const Route = createFileRoute('/components/dashboard')({
  component: DashboardPage,
});
