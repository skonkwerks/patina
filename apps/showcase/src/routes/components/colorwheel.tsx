import { createFileRoute } from '@tanstack/react-router';

import ColorWheelPage from '../../pages/components/colorwheel/component.js';

export const Route = createFileRoute('/components/colorwheel')({
  component: ColorWheelPage,
});
