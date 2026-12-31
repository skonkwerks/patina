import { createFileRoute } from '@tanstack/react-router';

import ToolbarPage from '../../pages/components/toolbar/component.js';

export const Route = createFileRoute('/components/toolbar')({
  component: ToolbarPage,
});
