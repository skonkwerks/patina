import { createFileRoute } from '@tanstack/react-router';

import SparklinePage from '../../pages/components/sparkline/component.js';

export const Route = createFileRoute('/components/sparkline')({
  component: SparklinePage,
});
