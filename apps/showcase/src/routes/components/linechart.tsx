import { createFileRoute } from '@tanstack/react-router';

import LineChartPage from '../../pages/components/linechart/component.js';

export const Route = createFileRoute('/components/linechart')({
  component: LineChartPage,
});
