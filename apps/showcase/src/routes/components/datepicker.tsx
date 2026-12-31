import { createFileRoute } from '@tanstack/react-router';

import DatePickerPage from '../../pages/components/datepicker/component.js';

export const Route = createFileRoute('/components/datepicker')({
  component: DatePickerPage,
});
