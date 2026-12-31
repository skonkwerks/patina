import { createFileRoute } from '@tanstack/react-router';

import TextDropAreaPage from '../../pages/components/textdroparea/component.js';

export const Route = createFileRoute('/components/textdroparea')({
  component: TextDropAreaPage,
});
