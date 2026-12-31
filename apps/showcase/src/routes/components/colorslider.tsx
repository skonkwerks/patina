import { createFileRoute } from '@tanstack/react-router';

import ColorSliderPage from '../../pages/components/colorslider/component.js';

export const Route = createFileRoute('/components/colorslider')({
  component: ColorSliderPage,
});
