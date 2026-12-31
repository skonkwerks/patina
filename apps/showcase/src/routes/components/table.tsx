import { createFileRoute } from '@tanstack/react-router';

import TablePage from '../../pages/components/table/component.js';

export const Route = createFileRoute('/components/table')({
  component: TablePage,
});
