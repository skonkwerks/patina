import { createFileRoute } from '@tanstack/react-router';

import ThemeSwatchPage from '../../pages/components/themeswatch/component.js';

export const Route = createFileRoute('/components/themeswatch')({
  component: ThemeSwatchPage,
});
