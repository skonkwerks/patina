import { createFileRoute } from '@tanstack/react-router';

import ActionsPage from '../../pages/components/actions/component.js';

export const Route = createFileRoute('/components/actions')({
  component: ActionsPage,
});
