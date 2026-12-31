import { createFileRoute } from '@tanstack/react-router';

import TogglePage from '../../pages/components/toggle/component.js';

export const Route = createFileRoute('/components/toggle')({
  component: TogglePage,
});
