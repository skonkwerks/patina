import { createFileRoute } from '@tanstack/react-router';

import ActionMenuPage from '../../pages/components/actionmenu/component.js';

export const Route = createFileRoute('/components/actionmenu')({
  component: ActionMenuPage,
});
