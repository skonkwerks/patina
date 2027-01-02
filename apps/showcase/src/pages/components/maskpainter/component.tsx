import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/maskpainter';

import { maskPainterDoc } from '../../../lib/docs/maskpainter.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const MaskPainterPage = () => (
  <ComponentPage doc={maskPainterDoc} source={source} examples={examples} />
);
MaskPainterPage.displayName = 'MaskPainterPage';

export default MaskPainterPage;
