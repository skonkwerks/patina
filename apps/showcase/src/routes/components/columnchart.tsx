import { createFileRoute } from '@tanstack/react-router';

import ColumnChartPage from '../../pages/components/columnchart/component.js';

export const Route = createFileRoute('/components/columnchart')({
  component: ColumnChartPage,
});
