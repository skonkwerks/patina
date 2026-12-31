import { createFileRoute } from '@tanstack/react-router';

import ColorAreaPage from '../../pages/components/colorarea/component.js';

export const Route = createFileRoute('/components/colorarea')({
  component: ColorAreaPage,
});
