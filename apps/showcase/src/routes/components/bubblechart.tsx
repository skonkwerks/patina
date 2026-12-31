import { createFileRoute } from '@tanstack/react-router';

import BubbleChartPage from '../../pages/components/bubblechart/component.js';

export const Route = createFileRoute('/components/bubblechart')({
  component: BubbleChartPage,
});
