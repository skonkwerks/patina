import { createFileRoute } from '@tanstack/react-router';

import SegmentedBarPage from '../../pages/components/segmentedbar/component.js';

export const Route = createFileRoute('/components/segmentedbar')({
  component: SegmentedBarPage,
});
