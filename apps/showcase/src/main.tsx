import './index.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { createSiteRouter } from './router.js';
import { Site } from './site.js';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('index.html has no #root element');
}
const router = createSiteRouter();

/** Draws the app in the place of the page's HTML, which the build made. */
const start = async (root: HTMLElement) => {
  // The HTML stays on screen until the page's code has arrived. React then draws the page anew
  // rather than hydrating it: what the visitor stored, their window and their time zone make it
  // differ from what the build could know.
  await router.load();
  // A visitor who has begun to read keeps their place: the router starts a page opened anew at its
  // top.
  const scrolledTo = document.querySelector('main')?.scrollTop ?? 0;
  if (scrolledTo > 0) {
    const stop = router.subscribe('onRendered', () => {
      stop();
      document.querySelector('main')?.scrollTo({ top: scrolledTo });
    });
  }
  createRoot(root).render(
    <StrictMode>
      <Site router={router} />
    </StrictMode>,
  );
};

// Not awaited here: an entry that waits makes the bundler split what it shares into a hundred files.
void start(rootElement);
