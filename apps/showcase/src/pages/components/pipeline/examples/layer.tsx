import { Pipeline } from '@skonkwerks/patina';

const PipelineOnCanvas = () => (
  <div className='bg-canvas rounded-lg p-4'>
    <Pipeline
      aria-label='Orders by stage'
      layer='canvas'
      stages={[
        { id: 'placed', label: 'Placed', value: 6 },
        { id: 'packed', label: 'Packed', value: 4 },
        { id: 'shipped', label: 'Shipped', value: 14 },
      ]}
    />
  </div>
);
PipelineOnCanvas.displayName = 'PipelineOnCanvas';

export default PipelineOnCanvas;
