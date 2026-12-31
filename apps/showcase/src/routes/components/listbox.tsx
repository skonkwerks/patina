import { createFileRoute } from '@tanstack/react-router';

import ListBoxPage from '../../pages/components/listbox/component.js';

export const Route = createFileRoute('/components/listbox')({
  component: ListBoxPage,
});
