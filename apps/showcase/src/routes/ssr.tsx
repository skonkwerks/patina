import { createFileRoute } from '@tanstack/react-router';

import SsrPage from '../pages/guides/ssr.js';

export const Route = createFileRoute('/ssr')({
  component: SsrPage,
});
