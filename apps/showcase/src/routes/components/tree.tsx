import { createFileRoute } from '@tanstack/react-router';

import TreePage from '../../pages/components/tree/component.js';

export const Route = createFileRoute('/components/tree')({
  component: TreePage,
});
