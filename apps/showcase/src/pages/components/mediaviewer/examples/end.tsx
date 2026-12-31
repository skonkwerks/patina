import { MediaViewer, useCarouselState } from '@skonkwerks/patina';

const photos = [
  {
    id: 'harbor',
    title: 'Harbor at noon',
    details: 'Two sailboats leave the harbor under the lighthouse.',
    src: '/media/harbor.svg',
    width: 1600,
    height: 900,
  },
  {
    id: 'dawn',
    title: 'Dawn over the ridge',
    details: 'The first light over the eastern ridge.',
    src: '/media/dawn.svg',
    width: 800,
    height: 600,
  },
  {
    id: 'dunes',
    title: 'Dunes',
    details: 'Three ridges of sand at the end of the afternoon.',
    src: '/media/dunes.svg',
    width: 800,
    height: 800,
  },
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

const ViewerWithColumn = () => {
  const state = useCarouselState({ items: photos });
  return (
    <MediaViewer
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
      shape={{ width: 4, height: 3 }}
      detailsPlacement='end'
      renderCaption={(photo) => photo.title}
      renderDetails={(photo) => <p>{photo.details}</p>}
      className='h-96'
    />
  );
};
ViewerWithColumn.displayName = 'ViewerWithColumn';

export default ViewerWithColumn;
