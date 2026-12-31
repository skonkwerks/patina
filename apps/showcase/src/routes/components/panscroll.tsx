import { createFileRoute } from '@tanstack/react-router';

import PanScrollPage from '../../pages/components/panscroll/component.js';

export const Route = createFileRoute('/components/panscroll')({
  component: PanScrollPage,
});
