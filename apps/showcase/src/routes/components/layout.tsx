import { createFileRoute } from '@tanstack/react-router';

import LayoutPage from '../../pages/components/layout/component.js';

export const Route = createFileRoute('/components/layout')({
  component: LayoutPage,
});
