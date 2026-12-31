import { createFileRoute } from '@tanstack/react-router';

import LinkPage from '../../pages/components/link/component.js';

export const Route = createFileRoute('/components/link')({
  component: LinkPage,
});
