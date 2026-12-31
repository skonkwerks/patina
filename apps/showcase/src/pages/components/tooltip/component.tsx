import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/tooltip';

import { tooltipDoc } from '../../../lib/docs/tooltip.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const TooltipPage = () => (
  <ComponentPage doc={tooltipDoc} source={source} examples={examples} />
);
TooltipPage.displayName = 'TooltipPage';

export default TooltipPage;
