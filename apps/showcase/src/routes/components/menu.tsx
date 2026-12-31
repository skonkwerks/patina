import { createFileRoute } from '@tanstack/react-router';

import MenuPage from '../../pages/components/menu/component.js';

export const Route = createFileRoute('/components/menu')({
  component: MenuPage,
});
