import { useState } from 'react';

import { Carousel, Switch, useCarouselState } from '@skonkwerks/patina';

const photos = [
  { id: 'harbor', title: 'Harbor at noon', src: '/media/harbor.svg' },
  { id: 'dawn', title: 'Dawn over the ridge', src: '/media/dawn.svg' },
  { id: 'dunes', title: 'Dunes', src: '/media/dunes.svg' },
];

const text = {
  'aria-roledescription': 'carousel',
  slideRoleDescription: 'slide',
  positionText: (position: number, count: number) =>
    `${String(position)} of ${String(count)}`,
  previousLabel: 'Previous photo',
  nextLabel: 'Next photo',
  previousDisabledReason: 'This is the first photo',
  nextDisabledReason: 'This is the last photo',
};

const PendingCarousel = () => {
  const state = useCarouselState({ items: photos });
  const [isPending, setIsPending] = useState(false);
  return (
    <div className='flex flex-col gap-4'>
      <Switch isSelected={isPending} onChange={setIsPending}>
        Saving
      </Switch>
      <Carousel
        {...text}
        aria-label='Landscapes'
        state={state}
        isPending={isPending}
        pendingText='Wait until the photo is saved'
        renderSlide={(photo) => (
          <img
            src={photo.src}
            alt={photo.title}
            className='size-full object-contain'
          />
        )}
        slideLabel={(photo) => photo.title}
      />
    </div>
  );
};
PendingCarousel.displayName = 'PendingCarousel';

export default PendingCarousel;
