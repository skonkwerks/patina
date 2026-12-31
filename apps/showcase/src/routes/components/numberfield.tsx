import { createFileRoute } from '@tanstack/react-router';

import NumberFieldPage from '../../pages/components/numberfield/component.js';

export const Route = createFileRoute('/components/numberfield')({
  component: NumberFieldPage,
});
