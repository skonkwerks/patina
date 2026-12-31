import { createFileRoute } from '@tanstack/react-router';

import SidebarPage from '../../pages/components/sidebar/component.js';

export const Route = createFileRoute('/components/sidebar')({
  component: SidebarPage,
});
