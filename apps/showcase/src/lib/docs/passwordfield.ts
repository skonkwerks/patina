import type { ComponentDoc } from './types.js';

export const passwordFieldDoc: ComponentDoc = {
  name: 'PasswordField',
  slug: 'passwordfield',
  title: 'Password field',
  group: '/components/text',
  source: 'aria/passwordfield',
  summary:
    'A text field for a password, with a toggle that shows the characters.',
  uses: ['Users sign in, or create or change a password.'],
  alternatives: [
    {
      need: 'A code from a text message or an authenticator app',
      use: '`OneTimeCodeField`',
    },
    { need: 'Text that is not secret', use: '`TextField`' },
  ],
  examples: [
    {
      title: 'Sign in',
      text: 'The password is hidden again when the form is submitted.',
      file: 'signin',
    },
    {
      title: 'New password',
      text: '`autoComplete="new-password"` lets password managers suggest and save a password. `validationDependencies` validates the confirmation again when the first entry changes.',
      file: 'newpassword',
    },
  ],
  interactions: [
    {
      title: 'Pointer and keyboard',
      rows: [
        {
          input: 'Press the toggle',
          result: 'Shows or hides the characters.',
        },
        {
          input: 'Submit or reset the form',
          result: 'Hides the characters.',
        },
      ],
    },
  ],
  accessibility: [
    'The toggle is a toggle button named "Show password". The name does not change; the pressed state indicates whether the characters are visible.',
    'The toggle is in the tab order after the input.',
    'Pasting is allowed, and spell checking is disabled while the characters are visible.',
  ],
  properties: {
    main: ['label', 'autoComplete'],
    groups: [
      {
        title: 'Field',
        isOpen: true,
        names: [
          'description',
          'optionalText',
          'info',
          'errorMessage',
          'placeholder',
        ],
      },
      { title: 'Advanced', names: ['validationDependencies', 'className'] },
    ],
  },
  inherited:
    "Other properties, such as `value`, `onChange`, `name` and `isRequired`, are passed to React Aria's [TextField](https://react-aria.adobe.com/TextField).",
  words: {
    group: 'passwordField',
    example:
      "<I18nProvider messages={{ passwordField: { showLabel: 'Passwort anzeigen' } }}>\n  <App />\n</I18nProvider>",
  },
};
