import { createFileRoute } from '@tanstack/react-router';

import MediaViewerPage from '../../pages/components/mediaviewer/component.js';

export const Route = createFileRoute('/components/mediaviewer')({
  component: MediaViewerPage,
});
