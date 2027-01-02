import { createFileRoute } from '@tanstack/react-router';

import PreviewTriggerPage from '../../pages/components/previewtrigger/component.js';

export const Route = createFileRoute('/components/previewtrigger')({
  component: PreviewTriggerPage,
});
