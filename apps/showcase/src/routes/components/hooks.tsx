import { createFileRoute } from '@tanstack/react-router';

import HooksPage from '../../pages/components/hooks/component.js';

export const Route = createFileRoute('/components/hooks')({
  component: HooksPage,
});
