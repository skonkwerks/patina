import { useState } from 'react';

import {
  Button,
  SplitPane,
  SplitPanes,
  type SplitPaneSize,
} from '@skonkwerks/patina';

const Restore = () => {
  // Store the sizes where they last, such as in the user's settings.
  const [stored, setStored] = useState(() => new Map<string, SplitPaneSize>());
  const [visit, setVisit] = useState(1);
  return (
    <div className='flex w-full flex-col items-start gap-3'>
      <Button onPress={() => setVisit(visit + 1)}>Reload the panes</Button>
      <div className='border-surface-border h-56 w-full rounded-lg border'>
        <SplitPanes key={visit} onResizeEnd={setStored}>
          <SplitPane
            id='customers'
            aria-label='Customers'
            defaultSize={stored.get('customers') ?? '30%'}
          >
            <p className='p-4 text-sm'>Contoso, Fabrikam, Northwind</p>
          </SplitPane>
          <SplitPane id='customer' aria-label='Customer'>
            <p className='p-4 text-sm'>
              Stored size: {stored.get('customers') ?? 'none'}
            </p>
          </SplitPane>
        </SplitPanes>
      </div>
    </div>
  );
};
Restore.displayName = 'Restore';

export default Restore;
