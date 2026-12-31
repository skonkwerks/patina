import { createFileRoute } from '@tanstack/react-router';

import MeterPage from '../../pages/components/meter/component.js';

export const Route = createFileRoute('/components/meter')({
  component: MeterPage,
});
