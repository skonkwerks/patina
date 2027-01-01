import { createFileRoute } from '@tanstack/react-router';

import ThemesPage from '../../pages/components/themes/component.js';

export const Route = createFileRoute('/components/themes')({
  component: ThemesPage,
});
