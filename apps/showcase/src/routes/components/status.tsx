import { createFileRoute } from '@tanstack/react-router';

import StatusPage from '../../pages/components/status/component.js';

export const Route = createFileRoute('/components/status')({
  component: StatusPage,
});
