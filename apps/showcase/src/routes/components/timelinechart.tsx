import { createFileRoute } from '@tanstack/react-router';

import TimelineChartPage from '../../pages/components/timelinechart/component.js';

export const Route = createFileRoute('/components/timelinechart')({
  component: TimelineChartPage,
});
