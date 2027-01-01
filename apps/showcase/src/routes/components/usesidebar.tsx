import { createFileRoute } from '@tanstack/react-router';

import UseSidebarPage from '../../pages/components/usesidebar/component.js';

export const Route = createFileRoute('/components/usesidebar')({
  component: UseSidebarPage,
});
