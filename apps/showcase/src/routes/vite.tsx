import { createFileRoute } from '@tanstack/react-router';

import VitePage from '../pages/guides/vite.js';

export const Route = createFileRoute('/vite')({
  component: VitePage,
});
