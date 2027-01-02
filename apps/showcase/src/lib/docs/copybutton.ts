import type { ComponentDoc } from './types.js';

export const copyButtonDoc: ComponentDoc = {
  name: 'CopyButton',
  slug: 'copybutton',
  title: 'Copy button',
  group: '/components/actions',
  source: 'composites/copybutton',
  summary: 'An icon button that copies text to the clipboard.',
  uses: [
    'Users copy a value to use it elsewhere, such as an order number, a link or a command.',
  ],
  alternatives: [
    {
      need: 'A copy action in a menu',
      use: '`MenuItem`, with the Clipboard API',
    },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'Name what is copied with `aria-label`.',
      file: 'basic',
    },
    {
      title: 'Error handling',
      text: 'Use `onCopyError` to display the value or instructions when the browser denies access to the clipboard.',
      file: 'error',
    },
  ],
  interactions: [],
  accessibility: [
    'The result is announced as a status: "Copied" or "Could not copy".',
    'The accessible name does not change while the result is displayed.',
  ],
  properties: {
    main: ['value', 'aria-label', 'hasTooltip'],
    groups: [
      { title: 'Events', isOpen: true, names: ['onCopy', 'onCopyError'] },
      { title: 'State', isOpen: true, names: ['disabledReason'] },
      { title: 'Layout', names: ['className', 'ref'] },
    ],
  },
  inherited:
    'Other properties, such as `variant` and `size`, are the same as for `IconButton`.',
  words: {
    group: 'copyButton',
    example:
      "<I18nProvider messages={{ copyButton: { copiedText: 'Kopiert' } }}>\n  <App />\n</I18nProvider>",
  },
};
