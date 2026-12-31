import { createFileRoute } from '@tanstack/react-router';

import TabsPage from '../../pages/components/tabs/component.js';

export const Route = createFileRoute('/components/tabs')({
  component: TabsPage,
});
