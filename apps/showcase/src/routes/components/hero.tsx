import { createFileRoute } from '@tanstack/react-router';

import HeroPage from '../../pages/components/hero/component.js';

export const Route = createFileRoute('/components/hero')({
  component: HeroPage,
});
