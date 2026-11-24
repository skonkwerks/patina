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
