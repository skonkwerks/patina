import { createFileRoute } from '@tanstack/react-router';

import DisclosurePage from '../../pages/components/disclosure/component.js';

export const Route = createFileRoute('/components/disclosure')({
  component: DisclosurePage,
});
