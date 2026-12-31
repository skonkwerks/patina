import { createFileRoute } from '@tanstack/react-router';

import ZoomablePicturePage from '../../pages/components/zoomablepicture/component.js';

export const Route = createFileRoute('/components/zoomablepicture')({
  component: ZoomablePicturePage,
});
