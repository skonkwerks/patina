import { createFileRoute } from '@tanstack/react-router';

import PeoplePage from '../../pages/components/people/component.js';

export const Route = createFileRoute('/components/people')({
  component: PeoplePage,
});
