import { createFileRoute } from '@tanstack/react-router';

import TimeRangePage from '../../pages/components/timerange/component.js';

export const Route = createFileRoute('/components/timerange')({
  component: TimeRangePage,
});
