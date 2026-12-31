import { createFileRoute } from '@tanstack/react-router';

import ScrollAreaPage from '../../pages/components/scrollarea/component.js';

export const Route = createFileRoute('/components/scrollarea')({
  component: ScrollAreaPage,
});
