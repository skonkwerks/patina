import type { ComponentDoc } from './types.js';

export const buttonDoc: ComponentDoc = {
  name: 'Button',
  slug: 'button',
  title: 'Button',
  group: '/components/actions',
  source: 'aria/button',
  summary: 'Performs an action when pressed.',
  uses: ['Users start an action, such as saving or opening a dialog.'],
  alternatives: [
    { need: 'Navigation', use: '`Link` or `LinkButton`' },
    { need: 'An icon without text', use: '`IconButton`' },
    { need: 'An action with variants', use: '`SplitButton`' },
    { need: 'A state that is on or off', use: '`Toggle`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`variant` (`outline`, `solid`, `ghost` or `link`), `tone` (`neutral`, `primary` or `destructive`), `size` and `radius` determine the appearance.',
      file: 'basic',
    },
    {
      title: 'Disabled with a reason and pending',
      text: 'Patina adds `disabledReason`, which explains why the button is disabled. While `isPending` is `true`, the button displays a progress indicator.',
      file: 'states',
    },
  ],
  interactions: [],
  accessibility: [
    'With `disabledReason`, the button stays focusable, so that the explanation is available with a keyboard.',
    'Use one button with `variant="solid"` and `tone="primary"` per page or dialog.',
  ],
  properties: {
    main: ['disabledReason', 'tooltip', 'className', 'ref'],
    groups: [],
  },
  inherited:
    "Other properties, such as `onPress`, `isDisabled`, `isPending` and `type`, are passed to React Aria's [Button](https://react-aria.adobe.com/Button), which also documents the keyboard interaction. `variant` (`outline`, `solid`, `ghost` or `link`), `tone` (`neutral`, `primary` or `destructive`), `size` and `radius` determine the appearance.",
};
