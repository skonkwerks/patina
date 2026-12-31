import { createFileRoute } from '@tanstack/react-router';

import ProgressBarPage from '../../pages/components/progressbar/component.js';

export const Route = createFileRoute('/components/progressbar')({
  component: ProgressBarPage,
});
