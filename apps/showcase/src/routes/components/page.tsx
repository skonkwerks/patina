import { createFileRoute } from '@tanstack/react-router';

import PagePage from '../../pages/components/page/component.js';

export const Route = createFileRoute('/components/page')({
  component: PagePage,
});
