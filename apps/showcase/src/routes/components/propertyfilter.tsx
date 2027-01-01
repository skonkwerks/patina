import { createFileRoute } from '@tanstack/react-router';

import PropertyFilterPage from '../../pages/components/propertyfilter/component.js';

export const Route = createFileRoute('/components/propertyfilter')({
  component: PropertyFilterPage,
});
