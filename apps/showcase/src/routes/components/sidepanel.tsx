import { createFileRoute } from '@tanstack/react-router';

import SidePanelPage from '../../pages/components/sidepanel/component.js';

export const Route = createFileRoute('/components/sidepanel')({
  component: SidePanelPage,
});
