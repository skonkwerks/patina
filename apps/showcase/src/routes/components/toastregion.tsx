import { createFileRoute } from '@tanstack/react-router';

import ToastRegionPage from '../../pages/components/toastregion/component.js';

export const Route = createFileRoute('/components/toastregion')({
  component: ToastRegionPage,
});
