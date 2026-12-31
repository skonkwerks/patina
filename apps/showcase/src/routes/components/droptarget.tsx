import { createFileRoute } from '@tanstack/react-router';

import DropTargetPage from '../../pages/components/droptarget/component.js';

export const Route = createFileRoute('/components/droptarget')({
  component: DropTargetPage,
});
