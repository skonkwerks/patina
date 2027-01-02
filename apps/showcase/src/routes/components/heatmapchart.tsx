import { createFileRoute } from '@tanstack/react-router';

import HeatmapChartPage from '../../pages/components/heatmapchart/component.js';

export const Route = createFileRoute('/components/heatmapchart')({
  component: HeatmapChartPage,
});
