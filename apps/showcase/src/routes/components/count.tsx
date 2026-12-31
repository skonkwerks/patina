import { createFileRoute } from '@tanstack/react-router';

import CountPage from '../../pages/components/count/component.js';

export const Route = createFileRoute('/components/count')({
  component: CountPage,
});
