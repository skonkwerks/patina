import { createFileRoute } from '@tanstack/react-router';

import PaginationPage from '../../pages/components/pagination/component.js';

export const Route = createFileRoute('/components/pagination')({
  component: PaginationPage,
});
