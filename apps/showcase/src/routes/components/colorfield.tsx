import { createFileRoute } from '@tanstack/react-router';

import ColorFieldPage from '../../pages/components/colorfield/component.js';

export const Route = createFileRoute('/components/colorfield')({
  component: ColorFieldPage,
});
