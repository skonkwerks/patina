import { createFileRoute } from '@tanstack/react-router';

import ScatterChartPage from '../../pages/components/scatterchart/component.js';

export const Route = createFileRoute('/components/scatterchart')({
  component: ScatterChartPage,
});
