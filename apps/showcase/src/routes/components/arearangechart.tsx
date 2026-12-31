import { createFileRoute } from '@tanstack/react-router';

import AreaRangeChartPage from '../../pages/components/arearangechart/component.js';

export const Route = createFileRoute('/components/arearangechart')({
  component: AreaRangeChartPage,
});
