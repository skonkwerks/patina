import { createFileRoute } from '@tanstack/react-router';

import InlineSeparatorPage from '../../pages/components/inlineseparator/component.js';

export const Route = createFileRoute('/components/inlineseparator')({
  component: InlineSeparatorPage,
});
