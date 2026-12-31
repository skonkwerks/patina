import { createFileRoute } from '@tanstack/react-router';

import StarRatingPage from '../../pages/components/starrating/component.js';

export const Route = createFileRoute('/components/starrating')({
  component: StarRatingPage,
});
