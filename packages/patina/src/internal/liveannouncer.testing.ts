/*
 * For stories only; never built or shipped (`tsconfig.build.json` leaves out `*.testing.ts` and `*.testing.tsx`).
 *
 * React Aria announces a pending control, and the opening of a modal, through its live announcer:
 * a transient node labelled by the control or the dialog's title. When that labelled element is
 * removed (a pending button whose read or save has ended, a dialog that closed), the node points at
 * nothing until React Aria clears it, and axe reports it, in that story and in the next one, since
 * the announcer is shared by the document. A story that removes such an element waits for the clear
 * before it ends.
 *
 * This relies on React Aria's implementation, not its documented API: the `[data-live-announcer]`
 * container, its labelled child, and its 7-second clear (react-aria 3.53.1). Check it again on every
 * React Aria upgrade: if a wait fails or nears its timeout, the announcer changed.
 */

import { pause } from './time.testing.js';

/** A labelled message React Aria's live announcer still holds. */
export const LIVE_ANNOUNCER_MESSAGE = '[data-live-announcer] [aria-labelledby]';

/** Longer than React Aria's live announcer keeps a message (7 seconds in react-aria 3.53.1). */
export const LIVE_ANNOUNCER_CLEAR_MS = 10_000;

/** How often a wait for the announcer looks again. */
const POLL_MS = 50;

/**
 * Waits until React Aria's live announcer lets go of what it announced (a pending control, a
 * dialog's opening), which is gone once that control's state ended or the dialog closed; it fails
 * the story if the announcer still holds it after `LIVE_ANNOUNCER_CLEAR_MS`.
 */
export const announcerCleared = async (document: Document) => {
  for (let waited = 0; waited < LIVE_ANNOUNCER_CLEAR_MS; waited += POLL_MS) {
    if (document.querySelector(LIVE_ANNOUNCER_MESSAGE) === null) {
      return;
    }
    await pause(POLL_MS);
  }
  throw new Error(
    `React Aria's live announcer still holds a message after ${LIVE_ANNOUNCER_CLEAR_MS}ms.`,
  );
};
