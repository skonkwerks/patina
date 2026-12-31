import { createFileRoute } from '@tanstack/react-router';

import TextFilterPage from '../../pages/components/textfilter/component.js';

export const Route = createFileRoute('/components/textfilter')({
  component: TextFilterPage,
});
