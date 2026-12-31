import { createFileRoute } from '@tanstack/react-router';

import CheckboxPage from '../../pages/components/checkbox/component.js';

export const Route = createFileRoute('/components/checkbox')({
  component: CheckboxPage,
});
