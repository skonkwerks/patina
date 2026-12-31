import { createFileRoute } from '@tanstack/react-router';

import PopoverPage from '../../pages/components/popover/component.js';

export const Route = createFileRoute('/components/popover')({
  component: PopoverPage,
});
