import { createFileRoute } from '@tanstack/react-router';

import ColorSwatchPage from '../../pages/components/colorswatch/component.js';

export const Route = createFileRoute('/components/colorswatch')({
  component: ColorSwatchPage,
});
