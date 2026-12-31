import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/pipeline';

import { pipelineDoc } from '../../../lib/docs/pipeline.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const PipelinePage = () => (
  <ComponentPage doc={pipelineDoc} source={source} examples={examples} />
);
PipelinePage.displayName = 'PipelinePage';

export default PipelinePage;
