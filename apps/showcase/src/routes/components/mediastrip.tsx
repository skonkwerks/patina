import { createFileRoute } from '@tanstack/react-router';

import MediaStripPage from '../../pages/components/mediastrip/component.js';

export const Route = createFileRoute('/components/mediastrip')({
  component: MediaStripPage,
});
