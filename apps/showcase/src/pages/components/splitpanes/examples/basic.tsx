import { SplitPane, SplitPanes } from '@skonkwerks/patina';

const Basic = () => (
  <div className='border-surface-border h-72 w-full rounded-lg border'>
    <SplitPanes>
      <SplitPane
        id='order'
        aria-label='Order'
        defaultSize='40%'
        minSize={160}
        maxSize='70%'
      >
        <div className='flex flex-col gap-1 p-4 text-sm'>
          <h3 className='font-medium'>Order SO-1041</h3>
          <p>Contoso, 3 items</p>
        </div>
      </SplitPane>
      <SplitPane id='notes' aria-label='Notes' minSize={160}>
        <div className='flex flex-col gap-1 p-4 text-sm'>
          <h3 className='font-medium'>Notes</h3>
          <p>Deliver to the north entrance before noon.</p>
        </div>
      </SplitPane>
    </SplitPanes>
  </div>
);
Basic.displayName = 'Basic';

export default Basic;
