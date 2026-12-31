import { createFileRoute } from '@tanstack/react-router';

import AlertPage from '../../pages/components/alert/component.js';

export const Route = createFileRoute('/components/alert')({
  component: AlertPage,
});
