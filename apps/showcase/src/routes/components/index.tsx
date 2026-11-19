import { createFileRoute } from '@tanstack/react-router';

import ComponentsPage from '../../pages/components/component.js';

export const Route = createFileRoute('/components/')({
  component: ComponentsPage,
});
