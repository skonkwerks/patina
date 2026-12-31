import { createFileRoute } from '@tanstack/react-router';

import ThemeModePage from '../../pages/components/thememode/component.js';

export const Route = createFileRoute('/components/thememode')({
  component: ThemeModePage,
});
