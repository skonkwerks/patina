import { createFileRoute } from '@tanstack/react-router';

import TimeRangePickerPage from '../../pages/components/timerangepicker/component.js';

export const Route = createFileRoute('/components/timerangepicker')({
  component: TimeRangePickerPage,
});
