import { createFileRoute } from '@tanstack/react-router';

import DateRangePickerPage from '../../pages/components/daterangepicker/component.js';

export const Route = createFileRoute('/components/daterangepicker')({
  component: DateRangePickerPage,
});
