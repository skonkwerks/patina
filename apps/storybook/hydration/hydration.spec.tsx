import '../.storybook/styles.css';

import type { ComponentType } from 'react';
import { I18nProvider } from 'react-aria-components';
import { hydrateRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { commands } from 'vitest/browser';

import { storiesOf, type StoryArguments, storyFiles } from './stories.js';

declare module 'vitest/browser' {
  interface BrowserCommands {
    renderStories: (
      file: string,
      args?: StoryArguments,
    ) => Promise<Readonly<Record<string, string>>>;
  }
}

/** A story hydrated from the server's HTML, and what React says of any difference it finds. */
const hydrate = async (html: string, Story: ComponentType) => {
  const mismatches: string[] = [];
  const log = vi.spyOn(console, 'error').mockImplementation((...parts) => {
    mismatches.push(parts.map(String).join(' '));
  });
  const container = document.createElement('div');
  container.innerHTML = html;
  document.body.append(container);
  const root = hydrateRoot(container, <Story />, {
    onRecoverableError: (error) => mismatches.push(String(error)),
  });
  await new Promise((resolve) => {
    setTimeout(resolve, 20);
  });
  return {
    container,
    mismatches,
    remove: () => {
      root.unmount();
      container.remove();
      log.mockRestore();
    },
  };
};

// React Aria marks today in the first render, in the server's zone and then in the browser's, and
// takes no other day for it. The test below holds what is left once the page is hydrated.
const MARKS_TODAY = [
  'aria/calendar/component.stories.tsx',
  'aria/rangecalendar/component.stories.tsx',
];

/** Every difference React finds in a file's stories, each after its story's name. */
const mismatchesIn = async (file: string, args: StoryArguments = {}) => {
  const pages = await commands.renderStories(file, args);
  const found: string[] = [];
  for (const [name, Story] of await storiesOf(file)) {
    const { mismatches, remove } = await hydrate(pages[name] ?? '', () => (
      <Story {...args} />
    ));
    remove();
    found.push(...mismatches.map((text) => `${name}: ${text}`));
  }
  return { pages, found };
};

it.each(Object.keys(storyFiles).filter((file) => !MARKS_TODAY.includes(file)))(
  '%s',
  async (file) => {
    const { found } = await mismatchesIn(file);
    expect(found).toEqual([]);
  },
);

// A width draws the plot on the server too, where what it shows must not depend on the server.
it.each(['cartesianchart', 'piechart', 'lanechart', 'timelinechart'])(
  '%s with an initialWidth',
  async (family) => {
    const { pages, found } = await mismatchesIn(
      `composites/${family}/component.stories.tsx`,
      { initialWidth: 600 },
    );
    expect(found).toEqual([]);
    expect(pages.Default).toMatch(/<svg[^>]* width="600"/);
  },
);

// In the server's language, since a change of language alone draws the days anew.
it.each(MARKS_TODAY)("%s marks the browser's today", async (file) => {
  // Without a value, a calendar opens at the current month, so today is always among its days.
  const args: StoryArguments = { defaultValue: null };
  const pages = await commands.renderStories(file, args);
  const today = new Intl.DateTimeFormat('en-US', { dateStyle: 'full' }).format(
    new Date(),
  );
  const stories = new Map(await storiesOf(file));
  const Default = stories.get('Default');
  if (Default === undefined) {
    throw new Error(`${file} has no Default story`);
  }
  const { container, remove } = await hydrate(pages.Default ?? '', () => (
    <I18nProvider locale='en-US'>
      <Default {...args} />
    </I18nProvider>
  ));
  const marked = [...container.querySelectorAll('[data-today]')].map(
    (day) => day.getAttribute('aria-label') ?? '',
  );
  remove();
  expect(marked).toEqual([expect.stringContaining(today)]);
});
