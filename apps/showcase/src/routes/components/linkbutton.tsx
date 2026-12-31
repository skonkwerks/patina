import { createFileRoute } from '@tanstack/react-router';

import LinkButtonPage from '../../pages/components/linkbutton/component.js';

export const Route = createFileRoute('/components/linkbutton')({
  component: LinkButtonPage,
});
