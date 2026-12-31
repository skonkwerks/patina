import { createFileRoute } from '@tanstack/react-router';

import ColorSwatchPickerPage from '../../pages/components/colorswatchpicker/component.js';

export const Route = createFileRoute('/components/colorswatchpicker')({
  component: ColorSwatchPickerPage,
});
