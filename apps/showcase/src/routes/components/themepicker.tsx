import { createFileRoute } from '@tanstack/react-router';

import ThemePickerPage from '../../pages/components/themepicker/component.js';

export const Route = createFileRoute('/components/themepicker')({
  component: ThemePickerPage,
});
