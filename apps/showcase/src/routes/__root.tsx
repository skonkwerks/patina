import { createRootRoute } from '@tanstack/react-router';

import { Root } from '../layout/root.js';
import NotFoundRoutePage from '../pages/notfound/component.js';

export const Route = createRootRoute({
  component: Root,
  notFoundComponent: NotFoundRoutePage,
});
