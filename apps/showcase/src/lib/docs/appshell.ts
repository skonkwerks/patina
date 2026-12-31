import type { ComponentDoc } from './types.js';

export const appShellDoc: ComponentDoc = {
  name: 'AppShell',
  slug: 'appshell',
  title: 'App shell',
  group: '/components/navigation',
  source: 'composites/appshell',
  summary:
    'The layout of an application: sidebar, page, side panel, tray and notifications.',
  uses: ['An application has a persistent sidebar and several pages.'],
  alternatives: [
    { need: 'The layout of one page inside the shell', use: '`Page`' },
    { need: 'Content beside a page', use: '`useSidePanel`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'Render the shell once and pass the current page as `children`. The preview runs in a window of its own.',
      file: 'basic',
      frame: { height: 420 },
    },
    {
      title: 'Phone layout',
      text: 'With `hasPhoneLayout`, windows narrower than 768 pixels display a top bar, a tab bar with the items marked `isTab`, and a menu with all items.',
      file: 'phone',
      frame: { height: 560, width: 360 },
    },
  ],
  interactions: [
    {
      title: 'Menu in the phone layout',
      rows: [
        { input: 'Menu tab', result: 'Opens the sidebar as a sheet.' },
        {
          input: 'Link, close button, `Escape` or swipe down',
          result: 'Closes the menu.',
        },
      ],
    },
  ],
  accessibility: [
    'The page is rendered in the `main` element. Do not add another one.',
    '`Sidebar` renders the navigation landmark, and the side panel is a complementary landmark.',
    'After a navigation, move focus to the new page heading with `focusPageHeading`.',
  ],
  properties: {
    main: ['sidebar', 'children', 'panelCloseLabel'],
    groups: [
      {
        title: 'Content',
        isOpen: true,
        names: ['pageActions', 'tray', 'notifications'],
      },
      {
        title: 'Phone layout',
        isOpen: true,
        names: ['hasPhoneLayout', 'topBar', 'menuLabel', 'menuCloseLabel'],
      },
    ],
  },
  words: {
    group: 'appShell',
    example:
      "<I18nProvider messages={{ appShell: { menuLabel: 'More' } }}>\n  <App />\n</I18nProvider>",
  },
};
