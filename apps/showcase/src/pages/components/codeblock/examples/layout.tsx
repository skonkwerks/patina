import { useState } from 'react';

import { CodeBlock, Switch } from '@skonkwerks/patina';

const code = `SELECT customer, SUM(total) AS revenue FROM orders WHERE placed_at >= '2026-01-01' GROUP BY customer ORDER BY revenue DESC
LIMIT 10;`;

const LongLines = () => {
  const [isWrapped, setIsWrapped] = useState(true);
  const [hasLineNumbers, setHasLineNumbers] = useState(true);
  return (
    <div className='flex w-full max-w-lg flex-col gap-4'>
      <div className='flex flex-wrap gap-4'>
        <Switch isSelected={isWrapped} onChange={setIsWrapped}>
          Wrap lines
        </Switch>
        <Switch isSelected={hasLineNumbers} onChange={setHasLineNumbers}>
          Line numbers
        </Switch>
      </div>
      <CodeBlock
        aria-label='Query'
        language='sql'
        code={code}
        isWrapped={isWrapped}
        hasLineNumbers={hasLineNumbers}
      />
    </div>
  );
};
LongLines.displayName = 'LongLines';

export default LongLines;
