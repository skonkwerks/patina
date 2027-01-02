import { createFileRoute } from '@tanstack/react-router';

import CardPage from '../../pages/components/card/component.js';

export const Route = createFileRoute('/components/card')({
  component: CardPage,
});
