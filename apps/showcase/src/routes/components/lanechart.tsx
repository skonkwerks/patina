import { createFileRoute } from '@tanstack/react-router';

import LaneChartPage from '../../pages/components/lanechart/component.js';

export const Route = createFileRoute('/components/lanechart')({
  component: LaneChartPage,
});
