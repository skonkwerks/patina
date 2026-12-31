import { createFileRoute } from '@tanstack/react-router';

import CollectionPreferencesPage from '../../pages/components/collectionpreferences/component.js';

export const Route = createFileRoute('/components/collectionpreferences')({
  component: CollectionPreferencesPage,
});
