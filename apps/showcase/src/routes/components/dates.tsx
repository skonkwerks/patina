import { createFileRoute } from '@tanstack/react-router';

import DatesPage from '../../pages/components/dates/component.js';

export const Route = createFileRoute('/components/dates')({
  component: DatesPage,
});
