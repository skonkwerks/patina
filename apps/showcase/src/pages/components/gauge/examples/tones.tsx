import { Gauge } from '@skonkwerks/patina';

const LoadByServer = () => (
  <div className='flex flex-wrap items-end gap-6'>
    <Gauge
      label='Server 1'
      tone='success'
      value={38}
      valueLabel='38%, normal'
    />
    <Gauge label='Server 2' tone='warning' value={84} valueLabel='84%, high' />
    <Gauge
      label='Server 3'
      tone='error'
      value={97}
      valueLabel='97%, overloaded'
    />
  </div>
);
LoadByServer.displayName = 'LoadByServer';

export default LoadByServer;
