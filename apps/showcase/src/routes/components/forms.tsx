import { createFileRoute } from '@tanstack/react-router';

import FormsPage from '../../pages/components/forms/component.js';

export const Route = createFileRoute('/components/forms')({
  component: FormsPage,
});
