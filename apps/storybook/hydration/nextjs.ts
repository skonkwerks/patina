/**
 * Opens every page of apps/nextjs in Chromium, in development and as built, and fails on any error
 * in the browser's console. Development names the element that differs and reports differences that a
 * build hides; a build runs the code an app ships. The browser's language and time zone are not the
 * server's, as a visitor's often are not.
 */
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import path from 'node:path';
import { setTimeout as pause } from 'node:timers/promises';

import { type Browser, chromium } from 'playwright';

const APP = path.join(import.meta.dirname, '../../nextjs');
/** How many pages are open at once. */
const TABS = 4;
/** How long a page has after it loads to report what hydration finds. */
const SETTLE_MS = 300;

const env = {
  ...process.env,
  TZ: 'Pacific/Pago_Pago',
  NEXT_TELEMETRY_DISABLED: '1',
};
const next = path.join(APP, 'node_modules/next/dist/bin/next');

const isAnswering = (origin: string) =>
  fetch(origin).then(
    () => true,
    () => false,
  );

/**
 * Serves the app with a command of Next.js, visits every page it links to, and gives the
 * errors, each after its page.
 */
const errorsIn = async (
  browser: Browser,
  command: 'dev' | 'start',
  port: number,
) => {
  const origin = `http://localhost:${port}`;
  if (await isAnswering(origin)) {
    throw new Error(`Another server is on port ${port}`);
  }
  const server = spawn(process.execPath, [next, command, '-p', String(port)], {
    cwd: APP,
    env,
    stdio: ['ignore', 'ignore', 'inherit'],
  });
  const context = await browser.newContext({
    locale: 'de-DE',
    timezoneId: 'Pacific/Kiritimati',
  });
  const errors: string[] = [];
  const visit = async (route: string) => {
    const page = await context.newPage();
    const report = (text: string) =>
      errors.push(`${command} ${route}: ${text.slice(0, 1500)}`);
    page.on('pageerror', (error) => report(String(error)));
    page.on('console', (message) => {
      if (message.type() === 'error') {
        report(message.text());
      }
    });
    const response = await page.goto(origin + route, { waitUntil: 'load' });
    if (response?.ok() !== true) {
      report(`answered ${String(response?.status())}`);
    }
    await pause(SETTLE_MS);
    const links = await page
      .locator('a[data-page]')
      .evaluateAll((all) => all.map((link) => link.getAttribute('href') ?? ''));
    await page.close();
    return links;
  };
  try {
    for (let tries = 0; ; tries += 1) {
      if (await isAnswering(origin)) {
        break;
      }
      if (server.exitCode !== null || tries === 100) {
        throw new Error(`next ${command} did not start on port ${port}`);
      }
      await pause(200);
    }
    // The index links to the groups, and a group to its components.
    const routes = new Set<string>(['/']);
    let found: readonly string[] = ['/'];
    while (found.length > 0) {
      const waiting = found.values();
      const links: string[] = [];
      await Promise.all(
        Array.from({ length: TABS }, async () => {
          for (const route of waiting) {
            links.push(...(await visit(route)));
          }
        }),
      );
      found = [...new Set(links)].filter((link) => !routes.has(link));
      found.forEach((link) => routes.add(link));
    }
    if (routes.size === 1) {
      throw new Error('The index links to no page');
    }
    process.stdout.write(`next ${command}: ${routes.size} pages\n`);
  } finally {
    await context.close();
    if (server.exitCode === null) {
      server.kill();
      await once(server, 'exit');
    }
  }
  return errors;
};

execFileSync(process.execPath, [next, 'build'], {
  cwd: APP,
  env,
  stdio: 'inherit',
});
const browser = await chromium.launch();
try {
  // One after the other: both write in .next.
  const errors = [
    ...(await errorsIn(browser, 'start', 5241)),
    ...(await errorsIn(browser, 'dev', 5242)),
  ];
  if (errors.length > 0) {
    console.error(errors.join('\n\n'));
    console.error(`\n${errors.length} errors in the browser's console.`);
    process.exitCode = 1;
  } else {
    process.stdout.write('Every page hydrated without an error.\n');
  }
} finally {
  await browser.close();
}
