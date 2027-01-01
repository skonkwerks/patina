import { fileURLToPath } from 'node:url';

import { createServer } from 'vite';
import type { BrowserCommand } from 'vitest/node';

import type { StoryArguments } from './stories.js';

type Server = typeof import('./server.js');

const isServer = (
  module: Readonly<Record<string, unknown>>,
): module is Server => typeof module.renderStories === 'function';

/** The server's time zone, a day behind the browser's at any moment (`BROWSER_ZONE`). */
const SERVER_ZONE = 'Pacific/Pago_Pago';
export const BROWSER_ZONE = 'Pacific/Kiritimati';

const startServer = async () => {
  const vite = await createServer({
    configFile: false,
    root: fileURLToPath(new URL('..', import.meta.url)),
    appType: 'custom',
    logLevel: 'error',
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  });
  const module: Readonly<Record<string, unknown>> = await vite.ssrLoadModule(
    '/hydration/server.tsx',
  );
  if (!isServer(module)) {
    throw new Error('hydration/server.tsx has no renderStories');
  }
  return module;
};
let server: ReturnType<typeof startServer> | undefined;

/** Renders a file's stories in Node, for the browser to hydrate. */
export const renderStories: BrowserCommand<
  [file: string, args?: StoryArguments]
> = async (_context, file, args) => {
  server ??= startServer();
  const { renderStories: render } = await server;
  const zone = process.env.TZ;
  process.env.TZ = SERVER_ZONE;
  try {
    return await render(file, args);
  } finally {
    if (zone === undefined) {
      delete process.env.TZ;
    } else {
      process.env.TZ = zone;
    }
  }
};
