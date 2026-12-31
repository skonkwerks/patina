import { createFileRoute } from '@tanstack/react-router';

import AvatarPage from '../../pages/components/avatar/component.js';

export const Route = createFileRoute('/components/avatar')({
  component: AvatarPage,
});
