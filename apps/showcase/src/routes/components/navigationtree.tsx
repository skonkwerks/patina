import { createFileRoute } from '@tanstack/react-router';

import NavigationTreePage from '../../pages/components/navigationtree/component.js';

export const Route = createFileRoute('/components/navigationtree')({
  component: NavigationTreePage,
});
