import { createFileRoute } from '@tanstack/react-router';

import StateDetailsPage from '../../pages/components/statedetails/component.js';

export const Route = createFileRoute('/components/statedetails')({
  component: StateDetailsPage,
});
