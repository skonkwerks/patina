/*
 * For stories only; never built or shipped (`tsconfig.build.json` leaves out `*.testing.ts`).
 */

/**
 * Waits `ms` milliseconds of real time, as a person does between steps: holding a press still,
 * pausing in their typing, or letting a press finish what it does after the release.
 */
export const pause = (ms: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });
