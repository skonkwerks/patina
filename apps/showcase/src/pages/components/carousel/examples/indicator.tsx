import { Carousel, useCarouselState } from '@skonkwerks/patina';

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

const CarouselWithDots = () => {
  const state = useCarouselState({ items: photos });
  return (
    <Carousel
      {...text}
      aria-label='Landscapes'
      state={state}
      shape={{ width: 16, height: 9 }}
      indicator={{
        scrubberLabel: 'Photo',
        renderThumbnail: (photo) => (
          <img src={photo.src} alt='' className='size-full object-cover' />
        ),
      }}
      renderSlide={(photo) => (
        <img
          src={photo.src}
          alt={photo.title}
          className='size-full object-contain'
        />
      )}
      slideLabel={(photo) => photo.title}
    />
  );
};
CarouselWithDots.displayName = 'CarouselWithDots';

export default CarouselWithDots;
