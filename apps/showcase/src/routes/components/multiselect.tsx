import { createFileRoute } from '@tanstack/react-router';

import MultiSelectPage from '../../pages/components/multiselect/component.js';

export const Route = createFileRoute('/components/multiselect')({
  component: MultiSelectPage,
});
