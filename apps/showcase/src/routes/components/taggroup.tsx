import { createFileRoute } from '@tanstack/react-router';

import TagGroupPage from '../../pages/components/taggroup/component.js';

export const Route = createFileRoute('/components/taggroup')({
  component: TagGroupPage,
});
