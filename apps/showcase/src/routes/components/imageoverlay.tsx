import { createFileRoute } from '@tanstack/react-router';

import ImageOverlayPage from '../../pages/components/imageoverlay/component.js';

export const Route = createFileRoute('/components/imageoverlay')({
  component: ImageOverlayPage,
});
