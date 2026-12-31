import { createFileRoute } from '@tanstack/react-router';

import ToggleGroupPage from '../../pages/components/togglegroup/component.js';

export const Route = createFileRoute('/components/togglegroup')({
  component: ToggleGroupPage,
});
