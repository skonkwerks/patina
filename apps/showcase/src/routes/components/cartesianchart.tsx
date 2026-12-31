import { createFileRoute } from '@tanstack/react-router';

import CartesianChartPage from '../../pages/components/cartesianchart/component.js';

export const Route = createFileRoute('/components/cartesianchart')({
  component: CartesianChartPage,
});
