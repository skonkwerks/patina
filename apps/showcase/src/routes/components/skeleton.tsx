import { createFileRoute } from '@tanstack/react-router';

import SkeletonPage from '../../pages/components/skeleton/component.js';

export const Route = createFileRoute('/components/skeleton')({
  component: SkeletonPage,
});
