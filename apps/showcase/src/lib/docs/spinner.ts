import type { ComponentDoc } from './types.js';

export const spinnerDoc: ComponentDoc = {
  name: 'Spinner',
  slug: 'spinner',
  title: 'Spinner',
  group: '/components/status',
  source: 'spinner',
  summary: 'A progress indicator for an operation of unknown duration.',
  uses: ['An operation is running, and its progress is not known.'],
  alternatives: [
    { need: 'A known progress', use: '`ProgressBar`' },
    {
      need: 'A button that is running an action',
      use: '`Button`, which displays a spinner itself',
    },
    { need: 'Data that is loading or failed to load', use: '`LoadStatus`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'Set `aria-label` when no text describes the operation.',
      file: 'basic',
    },
    {
      title: 'With a description',
      text: '`PendingStatus` displays a spinner with text.',
      file: 'status',
    },
    {
      title: 'Custom spinner',
      text: '`SpinnerProvider` replaces the spinner of all components inside it.',
      file: 'custom',
    },
  ],
  interactions: [],
  accessibility: [
    'With `aria-label`, the spinner is an image with a name. Otherwise it is hidden, and the text next to it must describe the operation.',
    '`PendingStatus` is announced as a status.',
    'The spinner does not rotate when the user prefers reduced motion.',
  ],
  properties: { main: ['aria-label', 'className'], groups: [] },
  inherited:
    '`size` sets the size: `sm` is 14, `md` 16 and `lg` 20 pixels. Defaults to `md`.',
  types: ['SpinnerGlyphProps', 'RenderSpinnerGlyph'],
  parts: [
    {
      name: 'PendingStatus',
      summary: 'Displays a spinner with a description.',
      properties: { main: ['text', 'className'], groups: [] },
    },
    {
      name: 'SpinnerProvider',
      summary: 'Replaces the spinner of all components.',
      properties: { main: ['renderGlyph', 'children'], groups: [] },
    },
  ],
};
