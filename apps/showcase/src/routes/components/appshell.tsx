import { createFileRoute } from '@tanstack/react-router';

import AppShellPage from '../../pages/components/appshell/component.js';

export const Route = createFileRoute('/components/appshell')({
  component: AppShellPage,
});
