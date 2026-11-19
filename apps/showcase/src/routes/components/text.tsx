import { createFileRoute } from '@tanstack/react-router';

import TextPage from '../../pages/components/text/component.js';

export const Route = createFileRoute('/components/text')({
  component: TextPage,
});
