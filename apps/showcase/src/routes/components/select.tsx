import { createFileRoute } from '@tanstack/react-router';

import SelectPage from '../../pages/components/select/component.js';

export const Route = createFileRoute('/components/select')({
  component: SelectPage,
});
