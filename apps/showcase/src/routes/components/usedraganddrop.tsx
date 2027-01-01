import { createFileRoute } from '@tanstack/react-router';

import UseDragAndDropPage from '../../pages/components/usedraganddrop/component.js';

export const Route = createFileRoute('/components/usedraganddrop')({
  component: UseDragAndDropPage,
});
