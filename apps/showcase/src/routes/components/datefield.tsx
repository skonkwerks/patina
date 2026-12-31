import { createFileRoute } from '@tanstack/react-router';

import DateFieldPage from '../../pages/components/datefield/component.js';

export const Route = createFileRoute('/components/datefield')({
  component: DateFieldPage,
});
