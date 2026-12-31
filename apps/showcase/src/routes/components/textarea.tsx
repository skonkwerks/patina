import { createFileRoute } from '@tanstack/react-router';

import TextAreaPage from '../../pages/components/textarea/component.js';

export const Route = createFileRoute('/components/textarea')({
  component: TextAreaPage,
});
