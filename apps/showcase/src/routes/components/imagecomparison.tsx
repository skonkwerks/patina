import { createFileRoute } from '@tanstack/react-router';

import ImageComparisonPage from '../../pages/components/imagecomparison/component.js';

export const Route = createFileRoute('/components/imagecomparison')({
  component: ImageComparisonPage,
});
