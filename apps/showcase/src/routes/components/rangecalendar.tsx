import { createFileRoute } from '@tanstack/react-router';

import RangeCalendarPage from '../../pages/components/rangecalendar/component.js';

export const Route = createFileRoute('/components/rangecalendar')({
  component: RangeCalendarPage,
});
