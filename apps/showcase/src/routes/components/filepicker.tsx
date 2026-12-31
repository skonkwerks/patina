import { createFileRoute } from '@tanstack/react-router';

import FilePickerPage from '../../pages/components/filepicker/component.js';

export const Route = createFileRoute('/components/filepicker')({
  component: FilePickerPage,
});
