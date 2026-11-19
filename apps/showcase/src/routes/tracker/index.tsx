import { createFileRoute } from '@tanstack/react-router';

import OverviewPage from '../../pages/tracker/overview/component.js';

export const Route = createFileRoute('/tracker/')({
  component: OverviewPage,
});
