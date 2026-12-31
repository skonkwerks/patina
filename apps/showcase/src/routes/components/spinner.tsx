import { createFileRoute } from '@tanstack/react-router';

import SpinnerPage from '../../pages/components/spinner/component.js';

export const Route = createFileRoute('/components/spinner')({
  component: SpinnerPage,
});
