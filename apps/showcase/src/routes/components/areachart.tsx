import { createFileRoute } from '@tanstack/react-router';

import AreaChartPage from '../../pages/components/areachart/component.js';

export const Route = createFileRoute('/components/areachart')({
  component: AreaChartPage,
});
