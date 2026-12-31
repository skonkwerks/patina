import { createFileRoute } from '@tanstack/react-router';

import FileTriggerPage from '../../pages/components/filetrigger/component.js';

export const Route = createFileRoute('/components/filetrigger')({
  component: FileTriggerPage,
});
