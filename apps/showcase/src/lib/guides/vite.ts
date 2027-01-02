import { INSTALL_COMMANDS } from '../install.js';
import type { Guide } from './types.js';

export const viteGuide: Guide = {
  slug: 'vite',
  title: 'Vite and single-page apps',
  summary:
    'Set up Patina in an app that is rendered in the browser, such as a single-page app built with Vite. No server is needed. For an app that renders HTML on a server, such as a Next.js app, use the guide for server-side rendering.',
  sections: [
    {
      title: 'Set up Vite',
      texts: [
        'These steps start from a new app. In an existing app that uses Tailwind CSS 4, skip steps 1 and 3.',
      ],
      parts: [
        {
          title: '1. Create the app',
          code: [
            {
              language: 'sh',
              title: 'Terminal',
              text: 'npm create vite@latest my-app -- --template react-ts\ncd my-app',
            },
          ],
        },
        {
          title: '2. Install',
          code: [
            {
              language: 'sh',
              title: 'Terminal, in the folder of the app',
              text: [
                ...INSTALL_COMMANDS,
                'npm install --save-dev @tailwindcss/vite',
              ].join('\n'),
            },
          ],
        },
        {
          title: '3. Add the Tailwind CSS plugin',
          code: [
            {
              language: 'tsx',
              title: 'vite.config.ts',
              text: `import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
});`,
            },
          ],
        },
        {
          title: '4. Import the styles',
          texts: [
            "Replace the styles of the template, which conflict with the theme. Import a theme's stylesheet for each theme that the app offers.",
          ],
          code: [
            {
              language: 'css',
              title: 'src/index.css',
              text: `@import 'tailwindcss';
@plugin 'tailwindcss-react-aria-components';
@import '@skonkwerks/patina/patina.css';
@import '@skonkwerks/patina/theme.css';
@import '@skonkwerks/patina/themes/patina.css';`,
            },
          ],
        },
        {
          title: '5. Set the theme',
          texts: [
            'Name the theme on `<html>`. Add the `dark` class there for dark mode.',
          ],
          code: [
            {
              language: 'html',
              title: 'index.html',
              text: `<!doctype html>
<html lang="en" data-patina-theme="patina">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Orders</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>`,
            },
          ],
        },
        {
          title: '6. Use the components',
          texts: [
            'Import each component from `@skonkwerks/patina`. Render one `ToastRegion` in the app to display the notifications of `showToast`.',
          ],
          code: [
            {
              language: 'tsx',
              title: 'src/App.tsx',
              text: `import {
  Cell,
  Column,
  Header,
  Row,
  showToast,
  Table,
  TableBody,
  TableHeader,
  ToastRegion,
} from '@skonkwerks/patina';

const orders = [
  { id: 'A-1041', customer: 'Northwind' },
  { id: 'A-1042', customer: 'Contoso' },
];

const App = () => (
  <main className="flex flex-col gap-4 p-6">
    <Header title="Orders" />
    <Table
      aria-label="Orders"
      emptyState={{ title: 'No orders' }}
      onRowAction={(id) => showToast({ title: \`Order \${id}\` })}
    >
      <TableHeader>
        <Column isRowHeader>Order</Column>
        <Column>Customer</Column>
      </TableHeader>
      <TableBody items={orders}>
        {(order) => (
          <Row>
            <Cell>{order.id}</Cell>
            <Cell>{order.customer}</Cell>
          </Row>
        )}
      </TableBody>
    </Table>
    <ToastRegion />
  </main>
);

export default App;`,
            },
          ],
        },
      ],
    },
    {
      title: 'Connect a router',
      texts: [
        'Links in Patina components, such as `Link`, `LinkButton` and the items of a `Menu`, load the whole page unless React Aria has the navigate function of the router. Render `RouterProvider` from `react-aria-components` in the root route, so that it contains every page.',
      ],
      parts: [
        {
          title: 'React Router',
          code: [
            {
              language: 'tsx',
              title: 'React Router: the root route',
              text: `import { RouterProvider } from 'react-aria-components';
import { Outlet, useHref, useNavigate } from 'react-router';

export const Root = () => {
  const navigate = useNavigate();
  return (
    <RouterProvider navigate={(href) => void navigate(href)} useHref={useHref}>
      <Outlet />
    </RouterProvider>
  );
};`,
            },
          ],
        },
        {
          title: 'TanStack Router',
          code: [
            {
              language: 'tsx',
              title: 'TanStack Router: the root route',
              text: `import { createRootRoute, Outlet, useRouter } from '@tanstack/react-router';
import { RouterProvider } from 'react-aria-components';

const Root = () => {
  const router = useRouter();
  return (
    <RouterProvider navigate={(href) => void router.navigate({ href })}>
      <Outlet />
    </RouterProvider>
  );
};

export const rootRoute = createRootRoute({ component: Root });`,
            },
          ],
        },
      ],
    },
    {
      title: 'Restore a stored theme',
      texts: [
        'When users can choose a theme or a mode, apply the stored choice before the first paint. Otherwise, the default theme is visible for a moment. Load a small script in `<head>`, before the app:',
      ],
      code: [
        {
          language: 'tsx',
          title: 'public/theme.js',
          text: `try {
  const { classList, dataset } = document.documentElement;
  dataset.patinaTheme = localStorage.getItem('theme') ?? 'patina';
  classList.toggle('dark', localStorage.getItem('mode') === 'dark');
} catch {
  // The browser does not allow storage: the theme in index.html stays.
}`,
        },
        {
          language: 'html',
          title: 'In the head of index.html',
          text: '<script src="/theme.js"></script>',
        },
      ],
    },
    {
      title: 'Differences from server-side rendering',
      texts: [
        'The components are the same. An app that is rendered only in the browser does not need the following:',
      ],
      table: {
        headings: ['Not needed', 'Reason'],
        rows: [
          [
            "`'use client'`",
            'There are no server components. Handlers, formatters and collection items can be in any file.',
          ],
          [
            '`initialWidth` on charts',
            'A chart measures its container before it is displayed.',
          ],
          [
            '`suppressHydrationWarning` and server values for storage or time',
            'There is no HTML from a server that the first render has to match.',
          ],
        ],
      },
    },
    {
      title: 'Troubleshooting',
      table: {
        headings: ['Symptom', 'Cause'],
        rows: [
          [
            'Components have no styles',
            'The `@tailwindcss/vite` plugin is missing from `vite.config.ts`, or `patina.css` is not imported.',
          ],
          [
            'Components have no colors',
            'The stylesheet of the theme is not imported, or `data-patina-theme` is missing on `<html>`.',
          ],
          [
            'A selected or focused item looks the same as the others',
            'The `tailwindcss-react-aria-components` plugin is missing from the CSS file.',
          ],
          [
            'A link loads the whole page again',
            '`RouterProvider` is missing, or does not contain the link.',
          ],
          [
            '`showToast` displays nothing',
            'The app does not render a `ToastRegion`.',
          ],
        ],
      },
    },
  ],
};
