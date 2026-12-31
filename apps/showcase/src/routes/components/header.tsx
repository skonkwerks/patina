import { createFileRoute } from '@tanstack/react-router';

import HeaderPage from '../../pages/components/header/component.js';

export const Route = createFileRoute('/components/header')({
  component: HeaderPage,
});
