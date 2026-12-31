import { createFileRoute } from '@tanstack/react-router';

import ColorPickerPage from '../../pages/components/colorpicker/component.js';

export const Route = createFileRoute('/components/colorpicker')({
  component: ColorPickerPage,
});
