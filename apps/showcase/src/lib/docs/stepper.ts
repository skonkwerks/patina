import type { ComponentDoc } from './types.js';

export const stepperDoc: ComponentDoc = {
  name: 'Stepper',
  slug: 'stepper',
  title: 'Stepper',
  group: '/components/overlays',
  source: 'composites/stepper',
  summary:
    'Displays the steps of a multi-step form and navigates between them.',
  uses: [
    'A form is divided into steps with a fixed order, such as an import in a dialog.',
  ],
  alternatives: [
    { need: 'Views without an order', use: '`Tabs`' },
    {
      need: 'The progress of a process that runs on its own',
      use: '`Pipeline`',
    },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'The application stores the current step.',
      file: 'basic',
    },
    {
      title: 'Unavailable steps',
      text: '`disabledReason` disables a step and explains why.',
      file: 'disabled',
    },
  ],
  interactions: [
    {
      title: 'Keyboard',
      rows: [
        { input: '`Tab`', result: 'Moves focus between the steps.' },
        { input: '`Enter` or `Space`', result: 'Selects the focused step.' },
      ],
    },
  ],
  accessibility: [
    '`aria-label` is required.',
    'The steps are an ordered list. The current step is identified by `aria-current="step"`.',
    'The current step stays focusable, so that focus is retained after a step is selected.',
    'A step with `disabledReason` stays focusable and exposes the explanation.',
  ],
  properties: {
    main: ['steps', 'currentStep', 'onStepChange', 'aria-label'],
    groups: [],
  },
};
