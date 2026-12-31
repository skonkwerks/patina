import { createFileRoute } from '@tanstack/react-router';

import SliderPage from '../../pages/components/slider/component.js';

export const Route = createFileRoute('/components/slider')({
  component: SliderPage,
});
