import { createFileRoute } from '@tanstack/react-router';

import ColorsPage from '../../pages/components/colors/component.js';

export const Route = createFileRoute('/components/colors')({
  component: ColorsPage,
});
