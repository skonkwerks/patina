import { createFileRoute } from '@tanstack/react-router';

import TimeFieldPage from '../../pages/components/timefield/component.js';

export const Route = createFileRoute('/components/timefield')({
  component: TimeFieldPage,
});
