import { createFileRoute } from '@tanstack/react-router';

import MaskPainterPage from '../../pages/components/maskpainter/component.js';

export const Route = createFileRoute('/components/maskpainter')({
  component: MaskPainterPage,
});
