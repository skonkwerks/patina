import { createFileRoute } from '@tanstack/react-router';

import ComboBoxPage from '../../pages/components/combobox/component.js';

export const Route = createFileRoute('/components/combobox')({
  component: ComboBoxPage,
});
