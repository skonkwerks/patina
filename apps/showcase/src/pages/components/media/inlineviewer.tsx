import { useState } from 'react';

import { MediaViewer, useCarouselState } from '@skonkwerks/patina';

import FavoriteToggle from './favoritetoggle.js';
import { carouselText, pictures } from './pictures.js';
import Slide from './slide.js';
import Thumbnail from './thumbnail.js';

/** A media viewer on the page: the carousel, then the caption line with its actions, then the details. */
const C = () => {
  const state = useCarouselState({ items: pictures });
  const [favorites, setFavorites] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  return (
    <MediaViewer
      {...carouselText}
      aria-label='Landscapes'
      state={state}
      shape={{ width: 4, height: 3 }}
      renderSlide={(picture) => <Slide picture={picture} />}
      renderCaption={(picture) => picture.title}
      renderActions={(picture) => (
        <FavoriteToggle
          picture={picture}
          favorites={favorites}
          onFavoritesChange={setFavorites}
        />
      )}
      renderDetails={(picture) => <p>{picture.details}</p>}
      indicator={{
        scrubberLabel: 'Picture',
        renderThumbnail: (picture) => <Thumbnail picture={picture} />,
      }}
      className='h-[30rem] w-full max-w-3xl'
    />
  );
};

C.displayName = 'InlineViewer';
export default C;
