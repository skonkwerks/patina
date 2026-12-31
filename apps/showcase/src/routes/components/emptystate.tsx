import { createFileRoute } from '@tanstack/react-router';

import EmptyStatePage from '../../pages/components/emptystate/component.js';

export const Route = createFileRoute('/components/emptystate')({
  component: EmptyStatePage,
});
