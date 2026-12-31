import { createFileRoute } from '@tanstack/react-router';

import AlertDialogPage from '../../pages/components/alertdialog/component.js';

export const Route = createFileRoute('/components/alertdialog')({
  component: AlertDialogPage,
});
