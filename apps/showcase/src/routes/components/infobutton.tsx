import { createFileRoute } from '@tanstack/react-router';

import InfoButtonPage from '../../pages/components/infobutton/component.js';

export const Route = createFileRoute('/components/infobutton')({
  component: InfoButtonPage,
});
