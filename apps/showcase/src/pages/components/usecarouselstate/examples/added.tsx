import { useState } from 'react';

import { Button, Carousel, useCarouselState } from '@skonkwerks/patina';

const initialPhotos = [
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

const GrowingCarousel = () => {
  const [photos, setPhotos] = useState(initialPhotos);
  const state = useCarouselState({ items: photos });
  const addPhoto = () => {
    const id = `photo-${String(photos.length + 1)}`;
    setPhotos([...photos, { id, title: 'New photo', src: '/media/dawn.svg' }]);
    state.turnTo(id);
  };
  return (
    <div className='flex flex-col gap-4'>
      <Button className='self-start' onPress={addPhoto}>
        Add photo
      </Button>
      <Carousel
        {...text}
        aria-label='Landscapes'
        state={state}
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
GrowingCarousel.displayName = 'GrowingCarousel';

export default GrowingCarousel;
