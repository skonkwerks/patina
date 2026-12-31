import { createFileRoute } from '@tanstack/react-router';

import GridListPage from '../../pages/components/gridlist/component.js';

export const Route = createFileRoute('/components/gridlist')({
  component: GridListPage,
});
