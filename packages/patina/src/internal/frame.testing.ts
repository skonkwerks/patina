/*
 * For stories only; never built or shipped (`tsconfig.build.json` leaves out `*.testing.ts`).
 */

/**
 * The next frame the browser draws, by which what was scheduled for it has run: React Aria's
 * state for a drag, or a pan following the pointer, which Motion works out a frame later.
 */
export const nextFrame = (view: Window = window) =>
  new Promise<void>((resolve) => {
    view.requestAnimationFrame(() => {
      resolve();
    });
  });

/**
 * Two frames: past the frame for which something was scheduled, and the one the browser draws
 * after it, by which what that frame did is laid out, such as the focus React Aria gives back to a
 * closed dialog's opener, or the scroll a picture's change of scale sets.
 */
export const nextFrames = async (view: Window = window) => {
  await nextFrame(view);
  await nextFrame(view);
};
