import { Gauge } from '@skonkwerks/patina';

const ProcessorLoad = () => <Gauge label='CPU' tone='neutral' value={38} />;
ProcessorLoad.displayName = 'ProcessorLoad';

export default ProcessorLoad;
