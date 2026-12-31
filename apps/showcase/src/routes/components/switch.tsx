import { createFileRoute } from '@tanstack/react-router';

import SwitchPage from '../../pages/components/switch/component.js';

export const Route = createFileRoute('/components/switch')({
  component: SwitchPage,
});
