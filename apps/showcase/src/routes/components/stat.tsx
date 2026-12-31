import { createFileRoute } from '@tanstack/react-router';

import StatPage from '../../pages/components/stat/component.js';

export const Route = createFileRoute('/components/stat')({
  component: StatPage,
});
