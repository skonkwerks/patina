import { INSTALL_COMMANDS } from '../install.js';
import type { Guide } from './types.js';

export const ssrGuide: Guide = {
  slug: 'ssr',
  title: 'Server-side rendering (SSR)',
  summary:
    'Set up Patina in a Next.js app, and write components whose HTML is the same on the server and in the browser. An app that is rendered only in the browser needs none of this: use the guide for Vite and single-page apps.',
  sections: [
    {
      title: 'Set up Next.js',
      texts: [
        'These steps are for the App Router and Tailwind CSS 4, which `create-next-app` sets up by default.',
      ],
      parts: [
        {
          title: '1. Install',
          code: [
            {
              language: 'sh',
              title: 'Terminal',
              text: INSTALL_COMMANDS.join('\n'),
            },
          ],
        },
        {
          title: '2. Import the styles',
          texts: [
            "Import a theme's stylesheet for each theme that the app offers. An app created without Tailwind CSS needs it set up first, as described in [Tailwind's guide for Next.js](https://tailwindcss.com/docs/installation/framework-guides/nextjs).",
          ],
          code: [
            {
              language: 'css',
              title: 'app/globals.css',
              text: `@import 'tailwindcss';
@import '@skonkwerks/patina/patina.css';
@import '@skonkwerks/patina/theme.css';
@import '@skonkwerks/patina/themes/patina.css';
@plugin 'tailwindcss-react-aria-components';`,
            },
          ],
        },
        {
          title: '3. Connect the router and the language',
          texts: [
            "Without `RouterProvider`, a link in a Patina component loads the whole page again. `I18nProvider` sets the language of dates and numbers on both sides; without it, the server uses `en-US` and the browser uses its own language. In an app with a `basePath`, also set `useHref` on `RouterProvider` to a function that adds it to the addresses of the app, such as `(href) => (href.startsWith('/') ? '/base' + href : href)`.",
          ],
          code: [
            {
              language: 'tsx',
              title: 'app/providers.tsx',
              text: `'use client';

import { I18nProvider } from '@skonkwerks/patina';
import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { RouterProvider } from 'react-aria-components';

export function Providers({ children }: { children: ReactNode }) {
  const router = useRouter();
  return (
    <I18nProvider locale="en-US">
      <RouterProvider navigate={(href) => router.push(href)}>
        {children}
      </RouterProvider>
    </I18nProvider>
  );
}`,
            },
          ],
        },
        {
          title: '4. Set the theme in the layout',
          texts: [
            'Add the `dark` class to `<html>` for dark mode. To restore a stored theme or mode before the first paint, set it on `<html>` from a small script file loaded in `<head>`, and add `suppressHydrationWarning` to `<html>`.',
          ],
          code: [
            {
              language: 'tsx',
              title: 'app/layout.tsx',
              text: `import './globals.css';

import type { ReactNode } from 'react';

import { Providers } from './providers';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-US" data-patina-theme="patina">
      <body className="bg-canvas text-canvas-foreground">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}`,
            },
          ],
        },
        {
          title: '5. Add a page',
          texts: [
            "The page is a server component, which can read the data. The table is a client component, because it contains a collection's rows and an event handler.",
          ],
          code: [
            {
              language: 'tsx',
              title: 'app/page.tsx',
              text: `import { Alert, LinkButton } from '@skonkwerks/patina';

import { Orders } from './orders';

export default async function Page() {
  const orders = [
    { id: 'A-1041', customer: 'Northwind' },
    { id: 'A-1042', customer: 'Contoso' },
  ];
  return (
    <main className="flex flex-col gap-4 p-6">
      <Alert tone="warning" title="Two orders are late" />
      <Orders orders={orders} />
      <LinkButton href="/customers">Customers</LinkButton>
    </main>
  );
}`,
            },
            {
              language: 'tsx',
              title: 'app/orders.tsx',
              text: `'use client';

import {
  Cell,
  Column,
  Row,
  showToast,
  Table,
  TableBody,
  TableHeader,
  ToastRegion,
} from '@skonkwerks/patina';

type Order = { id: string; customer: string };

export function Orders({ orders }: { orders: Order[] }) {
  return (
    <>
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
    </>
  );
}`,
            },
          ],
        },
      ],
    },
    {
      title: 'Server and client components',
      texts: [
        'React Server Components are separate from SSR. A server component runs only on the server. A client component, such as every Patina component, is rendered to HTML on the server by SSR, and then runs in the browser.',
        "A server component can import and render Patina's components. The code below belongs in a file marked `'use client'`:",
      ],
      table: {
        headings: ['Code', 'Reason'],
        rows: [
          [
            'An event handler, a formatter or a render function, such as `onPress`',
            'React cannot pass a function from a server component to a client component.',
          ],
          [
            'The items of a collection: the rows of a `Table`, the items of a `ListBox`, `Menu` or `Select`, the tabs of `Tabs`',
            'React sends a large page in several pieces, and React Aria omits the items in the later pieces from the HTML ([react-spectrum #11224](https://github.com/adobe/react-spectrum/issues/11224)). A small page can work until it grows.',
          ],
          [
            'Hooks, `showToast` and most style functions',
            'They run only in the browser. `buttonStyles`, `themeInUse`, `timeRangeBounds` and the functions for a `Board` layout also run on the server.',
          ],
        ],
      },
    },
    {
      title: 'Charts',
      texts: [
        'A chart is as wide as its container, which only a browser can measure. By default, the HTML has the legend and the space for the plot, and the plot is drawn after hydration. Set `initialWidth` to have the plot in the HTML too, such as for a chart at the top of a public page.',
        'Use the width the chart most often has. In a container of another width, the chart is drawn again once it is measured, and its height does not change.',
      ],
      code: [
        {
          language: 'tsx',
          title: 'A chart in the HTML',
          text: `<PieChart
  aria-label="Orders by channel"
  initialWidth={640}
  series={{
    type: 'pie',
    name: 'Orders',
    data: [
      { name: 'Online', y: 65 },
      { name: 'In store', y: 31 },
    ],
  }}
  emptyState="No orders this week"
/>`,
        },
      ],
    },
    {
      title: 'Values the server does not have',
      texts: [
        "The first render in the browser has to match the server's HTML. These values differ between the two:",
      ],
      table: {
        headings: ['Value', 'Behavior and recommendation'],
        rows: [
          [
            'Time zone',
            "`TimeRangePicker` displays local times in UTC until hydration. `Calendar` marks the server's current day, then the browser's. A chart axis with `timeZone: 'local'` is drawn after hydration.",
          ],
          [
            'Current time',
            '`timeRangeBounds` of a relative range ends at the current time. Use the result in a query or a chart axis, not in text. Set `now` on a `TimelineChart` to draw it on the server.',
          ],
          [
            'Browser storage',
            'Read `localStorage` with `useSyncExternalStore`, whose third argument is the value on the server.',
          ],
        ],
      },
      code: [
        {
          language: 'tsx',
          title: 'Reading a stored board layout',
          text: `const stored = useSyncExternalStore(
  () => () => {},
  () => localStorage.getItem('dashboard'),
  () => null,
);
const layout = parseBoardLayout(stored, FIRST_LAYOUT);`,
        },
      ],
    },
    {
      title: 'Troubleshooting',
      table: {
        headings: ['Symptom', 'Cause'],
        rows: [
          [
            '"Functions cannot be passed directly to Client Components"',
            "A server component passes a handler or a formatter. Move the component that does so to a file marked `'use client'`.",
          ],
          [
            'A hydration error in a table, list or menu',
            "Its items are in a server component. Move them to a file marked `'use client'`.",
          ],
          [
            'A hydration error in a date or number',
            'The server and the browser use different languages. Set `locale` on `I18nProvider`.',
          ],
          [
            'A link loads the whole page again',
            '`RouterProvider` is missing, or does not contain the link.',
          ],
          [
            'Components have no colors',
            'The stylesheet of the theme is not imported, or `data-patina-theme` is missing on `<html>`.',
          ],
        ],
      },
    },
  ],
};
