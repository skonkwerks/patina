import path from 'node:path';

import type { NextConfig } from 'next';

const config: NextConfig = {
  // Next.js otherwise writes an AGENTS.md here each time it runs.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // The examples are the showcase's, beside this app.
  turbopack: { root: path.join(import.meta.dirname, '../..') },
  // `pnpm check` checks the types, with the workspace's own compiler.
  typescript: {
    ignoreBuildErrors: true,
    tsconfigPath: 'tsconfig.next.json',
  },
};

export default config;
