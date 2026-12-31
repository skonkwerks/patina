import { createFileRoute } from '@tanstack/react-router';

import SplitButtonPage from '../../pages/components/splitbutton/component.js';

export const Route = createFileRoute('/components/splitbutton')({
  component: SplitButtonPage,
});
