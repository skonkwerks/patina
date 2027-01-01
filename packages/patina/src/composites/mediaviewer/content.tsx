'use client';

import { IconArrowsMaximize, IconArrowsMinimize } from '@tabler/icons-react';
import { useState } from 'react';

import { Dialog } from '../../aria/dialog/index.js';
import { IconToggle } from '../../aria/togglegroup/index.js';
import {
  type CarouselItem,
  type CarouselPending,
  type CarouselState,
  useCarouselKeyboard,
} from '../carousel/index.js';
import { MediaViewer, type MediaViewerContentProps } from './component.js';
import { mediaViewerDialogStyles } from './styles.js';

/** What the dialog's content shows, whoever holds where the viewer is. */
export type ContentBaseProps<T extends CarouselItem> =
  MediaViewerContentProps<T> &
    CarouselPending & {
      title: string;
      closeLabel: string;
      fullScreenLabel: string;
    };

type ContentProps<T extends CarouselItem> = ContentBaseProps<T> & {
  /** Where the viewer is: the caller's, or the one `OwnState` holds for this opening. */
  state: CarouselState<T>;
};

/**
 * A sidecar of `MediaViewerDialog`, private to the media viewer family: what the dialog holds while
 * it is open. It is mounted each time the dialog opens, so full screen starts off; where the viewer
 * is comes with it (`state`), the caller's or `OwnState`'s. The dialog's element says while it is
 * in full screen (`data-full-screen`), which the modal around it fills the window for. That element
 * takes the arrow keys, so they turn the viewer while the focus is anywhere in the dialog: on the
 * dialog itself as it opens, on full screen or the close control, on an action; not in a control
 * that uses them. The viewer is a group named by the dialog's title, which already names the
 * dialog.
 */
const C = <T extends CarouselItem>({
  state,
  title,
  closeLabel,
  fullScreenLabel,
  ...viewer
}: ContentProps<T>) => {
  const keyboard = useCarouselKeyboard(state, {
    isPending: viewer.isPending,
  });
  const [isFullScreen, setIsFullScreen] = useState(false);
  const styles = mediaViewerDialogStyles();
  return (
    <Dialog
      title={title}
      closeLabel={closeLabel}
      headerActions={
        <IconToggle
          size='sm'
          aria-label={fullScreenLabel}
          isSelected={isFullScreen}
          onChange={setIsFullScreen}
        >
          {({ isSelected }) =>
            isSelected ? (
              <IconArrowsMinimize
                aria-hidden
                className={styles.fullScreenIcon()}
              />
            ) : (
              <IconArrowsMaximize
                aria-hidden
                className={styles.fullScreenIcon()}
              />
            )
          }
        </IconToggle>
      }
      className={styles.dialog()}
      // React Aria's dialog passes on pointer events but not keyboard ones, so the keys go on its
      // own element through its documented `render`, which draws that element.
      render={(props) => (
        <section
          {...props}
          data-full-screen={isFullScreen || undefined}
          onKeyDown={(event) => {
            props.onKeyDown?.(event);
            keyboard.onKeyDown(event);
          }}
        />
      )}
    >
      <MediaViewer
        {...viewer}
        state={state}
        aria-label={title}
        role='group'
        layer='overlay'
        className={styles.viewer()}
      />
    </Dialog>
  );
};

C.displayName = 'MediaViewerDialogContent';
export default C;
