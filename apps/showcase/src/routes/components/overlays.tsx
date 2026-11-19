import { createFileRoute } from '@tanstack/react-router';

import OverlaysPage from '../../pages/components/overlays/component.js';

export const Route = createFileRoute('/components/overlays')({
  component: OverlaysPage,
});
