import { IconCpu } from '@tabler/icons-react';

import { Gauge } from '@skonkwerks/patina';

const ProcessorLoadIcon = () => (
  <Gauge label='CPU' tone='neutral' value={38} icon={<IconCpu aria-hidden />} />
);
ProcessorLoadIcon.displayName = 'ProcessorLoadIcon';

export default ProcessorLoadIcon;
