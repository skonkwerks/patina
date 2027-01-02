import { createFileRoute } from '@tanstack/react-router';

import CopyButtonPage from '../../pages/components/copybutton/component.js';

export const Route = createFileRoute('/components/copybutton')({
  component: CopyButtonPage,
});
