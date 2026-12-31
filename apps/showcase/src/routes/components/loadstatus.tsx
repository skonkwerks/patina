import { createFileRoute } from '@tanstack/react-router';

import LoadStatusPage from '../../pages/components/loadstatus/component.js';

export const Route = createFileRoute('/components/loadstatus')({
  component: LoadStatusPage,
});
