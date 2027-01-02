import { useState } from 'react';

import { Button, SplitPane, SplitPanes } from '@skonkwerks/patina';

const Collapsible = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  return (
    <div className='flex w-full flex-col items-start gap-3'>
      <Button onPress={() => setIsCollapsed(!isCollapsed)}>
        {isCollapsed ? 'Show folders' : 'Hide folders'}
      </Button>
      <div className='border-surface-border h-72 w-full rounded-lg border'>
        <SplitPanes>
          <SplitPane
            isCollapsible
            id='folders'
            aria-label='Folders'
            defaultSize={200}
            minSize={140}
            isCollapsed={isCollapsed}
            onCollapsedChange={setIsCollapsed}
          >
            <ul className='flex flex-col gap-2 p-4 text-sm'>
              <li>Invoices</li>
              <li>Receipts</li>
              <li>Contracts</li>
            </ul>
          </SplitPane>
          <SplitPane id='files' aria-label='Files' minSize={200}>
            <ul className='flex flex-col gap-2 p-4 text-sm'>
              <li>Invoice 2041</li>
              <li>Invoice 2042</li>
              <li>Invoice 2043</li>
            </ul>
          </SplitPane>
        </SplitPanes>
      </div>
    </div>
  );
};
Collapsible.displayName = 'Collapsible';

export default Collapsible;
