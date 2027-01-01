import { createFileRoute } from '@tanstack/react-router';

import UseFileDropPage from '../../pages/components/usefiledrop/component.js';

export const Route = createFileRoute('/components/usefiledrop')({
  component: UseFileDropPage,
});
