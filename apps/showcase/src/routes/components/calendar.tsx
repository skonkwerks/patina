import { createFileRoute } from '@tanstack/react-router';

import CalendarPage from '../../pages/components/calendar/component.js';

export const Route = createFileRoute('/components/calendar')({
  component: CalendarPage,
});
