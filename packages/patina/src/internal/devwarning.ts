// What the bundler replaces; the package has no types for Node, which it does not run on.
declare const process: Readonly<{ env: Readonly<{ NODE_ENV?: string }> }>;

/**
 * Says in the console what an app should fix, while it is being developed. A bundler building for
 * production sets `NODE_ENV`, as it does for React, and drops the words.
 */
export const warnInDevelopment = (message: string) => {
  if (process.env.NODE_ENV !== 'production') {
    console.warn(`Patina: ${message}`);
  }
};
