import { createFileRoute } from '@tanstack/react-router';

import FormPage from '../../pages/components/form/component.js';

export const Route = createFileRoute('/components/form')({
  component: FormPage,
});
