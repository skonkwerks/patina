import { createFileRoute } from '@tanstack/react-router';

import NavigationPage from '../../pages/components/navigation/component.js';

export const Route = createFileRoute('/components/navigation')({
  component: NavigationPage,
});
