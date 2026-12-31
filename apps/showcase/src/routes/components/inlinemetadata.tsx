import { createFileRoute } from '@tanstack/react-router';

import InlineMetadataPage from '../../pages/components/inlinemetadata/component.js';

export const Route = createFileRoute('/components/inlinemetadata')({
  component: InlineMetadataPage,
});
