import type { ComponentDoc } from './types.js';

export const codeBlockDoc: ComponentDoc = {
  name: 'CodeBlock',
  slug: 'codeblock',
  title: 'Code block',
  group: '/components/text',
  source: 'composites/codeblock',
  summary:
    'Displays code, with an optional title, line numbers, syntax highlighting and a button that copies it.',
  uses: [
    'Users read or copy code, a command, a configuration file or the output of a program.',
  ],
  alternatives: [
    { need: 'A key or a shortcut', use: '`Keyboard`' },
    { need: 'A value to copy, without code', use: '`CopyButton`' },
    { need: 'Text to edit', use: '`TextArea`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`title` is displayed in a header. Without `title` and `actions`, there is no header, and the copy button is next to the code.',
      file: 'basic',
    },
    {
      title: 'Syntax highlighting',
      text: 'No highlighter is included. This example uses [Shiki](https://shiki.style), which the app installs. Each language adds to the size of the app, so load only the ones you need. The code is displayed without colors until the highlighter has loaded. Code is highlighted again each time it changes, so for code that arrives in pieces, set `highlight` once it is complete.',
      file: 'shiki',
    },
    {
      title: 'Long lines',
      text: 'Long lines scroll horizontally, or wrap with `isWrapped`. To limit the height, set `className`, such as `max-h-96`.',
      file: 'layout',
    },
  ],
  interactions: [
    {
      title: 'Keyboard',
      rows: [
        {
          input: 'Tab',
          result: 'Moves focus to the actions, the code and the copy button.',
        },
        {
          input: 'Arrow keys',
          result: 'Scroll the code when it has focus.',
        },
      ],
    },
  ],
  accessibility: [
    'The code is a region that can be focused, so that it can be scrolled with a keyboard. Its accessible name is the `aria-label`, the `title` or the `language`.',
    'Line numbers are hidden from assistive technology and are not copied.',
    'The colors are text colors of the theme. They do not carry meaning that is missing from the code.',
  ],
  properties: {
    main: ['code', 'language', 'title'],
    groups: [
      {
        title: 'Syntax highlighting',
        isOpen: true,
        names: ['highlight', 'lines'],
      },
      {
        title: 'Display',
        isOpen: true,
        names: ['hasLineNumbers', 'isWrapped', 'hasCopyButton', 'actions'],
      },
      { title: 'Advanced', names: ['aria-label', 'className'] },
    ],
  },
  functions: ['createShikiHighlight'],
  words: {
    group: 'codeBlock',
    example:
      "<I18nProvider\n  messages={{\n    codeBlock: {\n      copyLabel: (name) => `${name ?? 'Code'} kopieren`,\n    },\n  }}\n>\n  <App />\n</I18nProvider>",
  },
};
