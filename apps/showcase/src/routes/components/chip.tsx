import { createFileRoute } from '@tanstack/react-router';

import ChipPage from '../../pages/components/chip/component.js';

export const Route = createFileRoute('/components/chip')({
  component: ChipPage,
});
