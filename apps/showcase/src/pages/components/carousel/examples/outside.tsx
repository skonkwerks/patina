import { Button, Carousel, useCarouselState } from '@skonkwerks/patina';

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

const CarouselWithButtons = () => {
  const state = useCarouselState({ items: photos });
  return (
    <div className='flex flex-col gap-4'>
      <div className='flex flex-wrap gap-2'>
        {photos.map((photo) => (
          <Button
            key={photo.id}
            size='sm'
            variant={photo.id === state.current?.id ? 'solid' : 'outline'}
            aria-current={photo.id === state.current?.id}
            onPress={() => state.turnTo(photo.id)}
          >
            {photo.title}
          </Button>
        ))}
      </div>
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
CarouselWithButtons.displayName = 'CarouselWithButtons';

export default CarouselWithButtons;
