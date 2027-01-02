import { createFileRoute } from '@tanstack/react-router';

import OneTimeCodeFieldPage from '../../pages/components/onetimecodefield/component.js';

export const Route = createFileRoute('/components/onetimecodefield')({
  component: OneTimeCodeFieldPage,
});
