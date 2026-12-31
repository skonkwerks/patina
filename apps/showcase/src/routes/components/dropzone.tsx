import { createFileRoute } from '@tanstack/react-router';

import DropZonePage from '../../pages/components/dropzone/component.js';

export const Route = createFileRoute('/components/dropzone')({
  component: DropZonePage,
});
