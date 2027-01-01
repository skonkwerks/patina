import { useCarouselKeyboard, useCarouselState } from '@skonkwerks/patina';

const photos = [
  { id: 'harbor', title: 'Harbor at noon', src: '/media/harbor.svg' },
  { id: 'dawn', title: 'Dawn over the ridge', src: '/media/dawn.svg' },
  { id: 'dunes', title: 'Dunes', src: '/media/dunes.svg' },
];

const KeyboardPhoto = () => {
  const state = useCarouselState({ items: photos });
  const { onKeyDown } = useCarouselKeyboard(state);
  return (
    <div
      // A focusable element with a name, for the arrow keys.
      role='group'
      aria-label='Photos. Use the left and right arrow keys.'
      tabIndex={0}
      onKeyDown={onKeyDown}
      className='flex max-w-sm flex-col gap-2 text-sm'
    >
      <img src={state.current?.src} alt={state.current?.title ?? ''} />
      <p role='status'>
        {state.index + 1} of {photos.length}
      </p>
    </div>
  );
};
KeyboardPhoto.displayName = 'KeyboardPhoto';

export default KeyboardPhoto;
