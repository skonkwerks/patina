import { createFileRoute } from '@tanstack/react-router';

import ChoicesPage from '../../pages/components/choices/component.js';

export const Route = createFileRoute('/components/choices')({
  component: ChoicesPage,
});
