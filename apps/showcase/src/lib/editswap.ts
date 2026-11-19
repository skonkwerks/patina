/**
 * Where a section that swaps what it shows for an editor in place stands: showing what is stored;
 * editing; or showing again, the editor having just been left, which is when its opener takes the
 * focus.
 */
export type EditSwapState = 'shown' | 'editing' | 'left';

/** What happens to such a section: its opener is pressed, its editor is left, its opener took the focus. */
export type EditSwapEvent = 'EDIT' | 'LEAVE' | 'OPENER_FOCUSED';

/**
 * The section's transitions, kept pure so they are tested without rendering. Leaving the editor is
 * remembered only until the opener has taken the focus, so an opener that mounts again later is no
 * reason to move the focus.
 */
export const editSwapReducer = (
  state: EditSwapState,
  event: EditSwapEvent,
): EditSwapState => {
  switch (event) {
    case 'EDIT':
      return 'editing';
    case 'LEAVE':
      return 'left';
    case 'OPENER_FOCUSED':
      return state === 'left' ? 'shown' : state;
    default:
      return state;
  }
};
