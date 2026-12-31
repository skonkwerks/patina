import { createFileRoute } from '@tanstack/react-router';

import PropertyListPage from '../../pages/components/propertylist/component.js';

export const Route = createFileRoute('/components/propertylist')({
  component: PropertyListPage,
});
