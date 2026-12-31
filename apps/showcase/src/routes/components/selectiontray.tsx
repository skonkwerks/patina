import { createFileRoute } from '@tanstack/react-router';

import SelectionTrayPage from '../../pages/components/selectiontray/component.js';

export const Route = createFileRoute('/components/selectiontray')({
  component: SelectionTrayPage,
});
