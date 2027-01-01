'use client';

import { DialogModal } from '../../aria/dialog/index.js';
import type { CarouselItem, CarouselPending } from '../carousel/index.js';
import type { MediaViewerContentProps } from './component.js';
import Content from './content.js';
import OwnState from './ownstate.js';
import type { MediaViewerDialogSet } from './set.js';
import { mediaViewerDialogStyles } from './styles.js';

export type { MediaViewerDialogSet } from './set.js';

export type MediaViewerDialogProps<T extends CarouselItem> =
  MediaViewerContentProps<T> &
    MediaViewerDialogSet<T> &
    CarouselPending & {
      /** The title of the dialog, which is also the accessible name of the viewer. */
      title: string;
      /** The accessible name of the close button. */
      closeLabel: string;
      /** The accessible name of the full screen toggle. */
      fullScreenLabel: string;
      /** Whether the dialog is open. Omit it inside a `DialogTrigger`. */
      isOpen?: boolean;
      /** Called when the dialog opens or closes. Omit it inside a `DialogTrigger`. */
      onOpenChange?: (isOpen: boolean) => void;
      /** Whether the user is prevented from closing the dialog. `isPending` has the same effect. Defaults to `false`. */
      isDismissDisabled?: boolean;
      /** Additional class names for the size, such as `max-w-4xl` or `h-[70vh]`. Not applied in full screen. */
      className?: string;
    };

/**
 * Displays a `MediaViewer` in a modal dialog with a full screen toggle. Render it in a
 * `DialogTrigger`, or control it with `isOpen` and `onOpenChange`. The arrow keys change the slide
 * from anywhere in the dialog, except in controls that use them. Each time it opens, it starts at
 * its default size.
 */
export const MediaViewerDialog = <T extends CarouselItem>({
  isOpen,
  onOpenChange,
  isDismissDisabled = false,
  className,
  items,
  defaultCurrentId,
  state,
  ...content
}: MediaViewerDialogProps<T>) => (
  <DialogModal
    isOpen={isOpen}
    onOpenChange={onOpenChange}
    // A write on its way holds the dialog open as well as the viewer still.
    isDismissDisabled={isDismissDisabled || content.isPending === true}
    className={mediaViewerDialogStyles().modal({ className })}
  >
    {state === undefined ? (
      <OwnState
        {...content}
        items={items}
        defaultCurrentId={defaultCurrentId}
      />
    ) : (
      <Content {...content} state={state} />
    )}
  </DialogModal>
);
