import { createRootRoute } from '@tanstack/react-router';

import Shell from '../layout/shell.js';
import NotFoundRoutePage from '../pages/notfound/component.js';

export const Route = createRootRoute({
  component: Shell,
  notFoundComponent: NotFoundRoutePage,
});
