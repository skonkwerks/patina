import { createFileRoute } from '@tanstack/react-router';

import CollectionsPage from '../../pages/components/collections/component.js';

export const Route = createFileRoute('/components/collections')({
  component: CollectionsPage,
});
