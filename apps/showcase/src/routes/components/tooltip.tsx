import { createFileRoute } from '@tanstack/react-router';

import TooltipPage from '../../pages/components/tooltip/component.js';

export const Route = createFileRoute('/components/tooltip')({
  component: TooltipPage,
});
