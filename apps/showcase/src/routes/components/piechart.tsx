import { createFileRoute } from '@tanstack/react-router';

import PieChartPage from '../../pages/components/piechart/component.js';

export const Route = createFileRoute('/components/piechart')({
  component: PieChartPage,
});
