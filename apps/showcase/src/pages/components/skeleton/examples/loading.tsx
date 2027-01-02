import { useState } from 'react';

import { Avatar, Skeleton, SkeletonGroup, Switch } from '@skonkwerks/patina';

const CustomerCard = () => {
  const [isLoading, setIsLoading] = useState(true);
  return (
    <div className='flex w-80 flex-col gap-4 text-sm'>
      <Switch isSelected={isLoading} onChange={setIsLoading}>
        Loading
      </Switch>
      {isLoading ? (
        <SkeletonGroup
          pendingText='Loading the customer'
          className='flex items-center gap-3'
        >
          <Skeleton shape='circle' className='size-8' />
          <div className='flex-1'>
            <Skeleton className='w-32' />
            <Skeleton className='w-48' />
          </div>
        </SkeletonGroup>
      ) : (
        <div className='flex items-center gap-3'>
          <Avatar name='Ada Park' />
          <div>
            <p className='font-medium'>Ada Park</p>
            <p>Purchasing, Northwind</p>
          </div>
        </div>
      )}
    </div>
  );
};
CustomerCard.displayName = 'CustomerCard';

export default CustomerCard;
