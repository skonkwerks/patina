import { createFileRoute } from '@tanstack/react-router';

import GaugePage from '../../pages/components/gauge/component.js';

export const Route = createFileRoute('/components/gauge')({
  component: GaugePage,
});
