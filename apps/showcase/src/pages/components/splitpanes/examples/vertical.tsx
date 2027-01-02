import { SplitPane, SplitPanes } from '@skonkwerks/patina';

const Vertical = () => (
  <div className='border-surface-border h-96 w-full rounded-lg border'>
    <SplitPanes>
      <SplitPane id='messages' aria-label='Messages' defaultSize='35%'>
        <ul className='flex flex-col gap-2 p-4 text-sm'>
          <li>Delivery date</li>
          <li>Invoice 2041</li>
          <li>Returned item</li>
        </ul>
      </SplitPane>
      <SplitPane id='conversation' aria-label='Conversation' minSize={200}>
        <SplitPanes orientation='vertical'>
          <SplitPane id='message' aria-label='Message'>
            <p className='p-4 text-sm'>
              Can the order arrive on Thursday instead of Friday?
            </p>
          </SplitPane>
          <SplitPane
            id='attachments'
            aria-label='Attachments'
            defaultSize={120}
          >
            <p className='p-4 text-sm'>order-1041.pdf</p>
          </SplitPane>
        </SplitPanes>
      </SplitPane>
    </SplitPanes>
  </div>
);
Vertical.displayName = 'Vertical';

export default Vertical;
