import { createFileRoute } from '@tanstack/react-router';

import DialogPage from '../../pages/components/dialog/component.js';

export const Route = createFileRoute('/components/dialog')({
  component: DialogPage,
});
