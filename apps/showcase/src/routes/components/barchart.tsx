import { createFileRoute } from '@tanstack/react-router';

import BarChartPage from '../../pages/components/barchart/component.js';

export const Route = createFileRoute('/components/barchart')({
  component: BarChartPage,
});
