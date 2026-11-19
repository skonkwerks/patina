import { createFileRoute } from '@tanstack/react-router';

import HomePage from '../pages/home/component.js';

export const Route = createFileRoute('/')({
  component: HomePage,
});
