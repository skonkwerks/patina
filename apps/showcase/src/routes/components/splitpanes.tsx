import { createFileRoute } from '@tanstack/react-router';

import SplitPanesPage from '../../pages/components/splitpanes/component.js';

export const Route = createFileRoute('/components/splitpanes')({
  component: SplitPanesPage,
});
