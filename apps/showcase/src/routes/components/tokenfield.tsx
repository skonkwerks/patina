import { createFileRoute } from '@tanstack/react-router';

import TokenFieldPage from '../../pages/components/tokenfield/component.js';

export const Route = createFileRoute('/components/tokenfield')({
  component: TokenFieldPage,
});
