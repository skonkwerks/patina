import { createFileRoute } from '@tanstack/react-router';

import ButtonPage from '../../pages/components/button/component.js';

export const Route = createFileRoute('/components/button')({
  component: ButtonPage,
});
