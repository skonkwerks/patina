'use client';

import type { Key } from 'react-aria-components';

import { type CarouselItem, useCarouselState } from '../carousel/index.js';
import Content, { type ContentBaseProps } from './content.js';

type OwnStateProps<T extends CarouselItem> = ContentBaseProps<T> & {
  items: readonly T[];
  defaultCurrentId?: Key;
};

/**
 * A sidecar of `MediaViewerDialog`, private to the media viewer family: where the viewer is, for a
 * dialog whose caller does not hold it. It is mounted each time the dialog opens, so the viewer
 * starts from the slide it opens on (`defaultCurrentId`), and it holds the set as it changes.
 */
const C = <T extends CarouselItem>({
  items,
  defaultCurrentId,
  ...content
}: OwnStateProps<T>) => {
  const state = useCarouselState({ items, defaultCurrentId });
  return <Content {...content} state={state} />;
};

C.displayName = 'MediaViewerDialogOwnState';
export default C;
