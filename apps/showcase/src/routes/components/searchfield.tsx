import { createFileRoute } from '@tanstack/react-router';

import SearchFieldPage from '../../pages/components/searchfield/component.js';

export const Route = createFileRoute('/components/searchfield')({
  component: SearchFieldPage,
});
