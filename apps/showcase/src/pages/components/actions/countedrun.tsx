import { useState } from 'react';
import type { Selection } from 'react-aria-components';

import { Menu, MenuItem, SplitButton } from '@skonkwerks/patina';

/** A Run whose menu sets how many times a press runs it, with a line that counts the runs. */
const C = () => {
  const [count, setCount] = useState<Selection>(() => new Set(['1']));
  const [runs, setRuns] = useState(0);
  const chosen = count === 'all' ? '1' : String([...count][0] ?? '1');
  return (
    <div className='flex flex-col items-start gap-2'>
      <SplitButton
        onPress={() => setRuns((n) => n + Number(chosen))}
        menuLabel={`Run count: ${chosen}`}
        menu={
          <Menu
            aria-label='Run count'
            selectionMode='single'
            disallowEmptySelection
            selectedKeys={count}
            onSelectionChange={setCount}
          >
            <MenuItem id='1'>Run once</MenuItem>
            <MenuItem id='3'>Run 3 times</MenuItem>
            <MenuItem id='10'>Run 10 times</MenuItem>
          </Menu>
        }
      >
        Run
      </SplitButton>
      <p role='status' className='text-surface-foreground-muted text-sm'>
        {runs === 0 ? 'Not run yet' : `Runs so far: ${String(runs)}`}
      </p>
    </div>
  );
};
C.displayName = 'CountedRun';

export default C;
