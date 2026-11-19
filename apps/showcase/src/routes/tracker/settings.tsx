import { createFileRoute } from '@tanstack/react-router';

import SettingsPage from '../../pages/tracker/settings/component.js';

export const Route = createFileRoute('/tracker/settings')({
  component: SettingsPage,
});
