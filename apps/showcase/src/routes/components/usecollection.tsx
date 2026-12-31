import { createFileRoute } from '@tanstack/react-router';

import UseCollectionPage from '../../pages/components/usecollection/component.js';

export const Route = createFileRoute('/components/usecollection')({
  component: UseCollectionPage,
});
