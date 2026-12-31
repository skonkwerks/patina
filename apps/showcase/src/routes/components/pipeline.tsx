import { createFileRoute } from '@tanstack/react-router';

import PipelinePage from '../../pages/components/pipeline/component.js';

export const Route = createFileRoute('/components/pipeline')({
  component: PipelinePage,
});
