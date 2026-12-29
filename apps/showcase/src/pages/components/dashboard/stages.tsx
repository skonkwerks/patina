import { useState } from 'react';

import { Pipeline, Switch } from '@skonkwerks/patina';

/** How many of the day's orders are at each stage. */
type Day = Readonly<{ placed: number; packed: number; shipped: number }>;

/** A shop's orders at each stage, on a quiet day and a busy one. */
const DAYS: Readonly<Record<'quiet' | 'busy', Day>> = {
  quiet: { placed: 6, packed: 0, shipped: 0 },
  busy: { placed: 6, packed: 4, shipped: 14 },
};

/** A count of orders in words. */
const orders = (count: number) =>
  `${String(count)} ${count === 1 ? 'order' : 'orders'}`;

/** The sentence over the stages: where things stand, the stage that most needs the eye first. */
const headline = ({ placed, packed, shipped }: Day) => {
  if (packed > 0) {
    return `${orders(packed)} ready for pickup`;
  }
  if (placed > 0) {
    return `${orders(placed)} waiting to be packed`;
  }
  if (shipped > 0) {
    return `${orders(shipped)} on their way`;
  }
  return 'No orders yet today';
};

/**
 * A status sentence over a pipeline, for things that move through stages and are often few: the
 * sentence says where things stand, the stages show how many are at each, the empty ones muted.
 */
const C = () => {
  const [isBusy, setIsBusy] = useState(false);
  const day = isBusy ? DAYS.busy : DAYS.quiet;
  return (
    <div className='flex w-full flex-col gap-5'>
      <Switch isSelected={isBusy} onChange={setIsBusy}>
        Busy day
      </Switch>
      <div className='flex flex-col gap-1'>
        <h3 className='text-2xl font-semibold'>{headline(day)}</h3>
        <p className='text-surface-foreground-muted text-sm'>
          {day.packed > 0
            ? 'The courier comes at 4 pm'
            : 'No pickup booked yet'}
        </p>
      </div>
      <Pipeline
        aria-label='Orders by stage'
        stages={[
          { id: 'placed', label: 'Placed', value: day.placed },
          { id: 'packed', label: 'Packed', value: day.packed },
          { id: 'shipped', label: 'Shipped', value: day.shipped },
        ]}
      />
    </div>
  );
};
C.displayName = 'Stages';

export default C;
