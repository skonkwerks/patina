import { Carousel, useCarouselState } from '@skonkwerks/patina';

import { carouselText, pictures } from './pictures.js';
import Slide from './slide.js';
import Thumbnail from './thumbnail.js';

/** A carousel on its own, with a dot for each slide. */
const C = () => {
  const state = useCarouselState({ items: pictures });
  return (
    <Carousel
      {...carouselText}
      aria-label='Pictures, one at a time'
      state={state}
      shape={{ width: 16, height: 9 }}
      renderSlide={(picture) => <Slide picture={picture} />}
      slideLabel={(picture) => picture.title}
      indicator={{
        scrubberLabel: 'Picture',
        renderThumbnail: (picture) => <Thumbnail picture={picture} />,
      }}
      className='h-80 w-full max-w-2xl'
    />
  );
};

C.displayName = 'PictureCarousel';
export default C;
