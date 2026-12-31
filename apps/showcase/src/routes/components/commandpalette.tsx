import { createFileRoute } from '@tanstack/react-router';

import CommandPalettePage from '../../pages/components/commandpalette/component.js';

export const Route = createFileRoute('/components/commandpalette')({
  component: CommandPalettePage,
});
