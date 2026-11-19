import { createFileRoute } from '@tanstack/react-router';

import MediaPage from '../../pages/components/media/component.js';

export const Route = createFileRoute('/components/media')({
  component: MediaPage,
});
