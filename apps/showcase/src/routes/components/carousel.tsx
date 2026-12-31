import { createFileRoute } from '@tanstack/react-router';

import CarouselPage from '../../pages/components/carousel/component.js';

export const Route = createFileRoute('/components/carousel')({
  component: CarouselPage,
});
