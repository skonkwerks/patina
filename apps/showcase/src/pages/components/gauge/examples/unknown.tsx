import { Gauge } from '@skonkwerks/patina';

const UnreportedLoad = () => (
  <Gauge label='Disk' tone='neutral' valueLabel='Not reported' />
);
UnreportedLoad.displayName = 'UnreportedLoad';

export default UnreportedLoad;
