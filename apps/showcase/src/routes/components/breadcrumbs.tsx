import { createFileRoute } from '@tanstack/react-router';

import BreadcrumbsPage from '../../pages/components/breadcrumbs/component.js';

export const Route = createFileRoute('/components/breadcrumbs')({
  component: BreadcrumbsPage,
});
