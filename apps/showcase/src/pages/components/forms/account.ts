/** What the account form holds while it is filled in. */
export type AccountDraft = {
  name: string;
  email: string;
  key: string;
  website: string;
  plan: string;
};

/** The account form's starting state: every field empty, on the Team plan. */
export const defaultAccountDraft = (): AccountDraft => ({
  name: '',
  email: '',
  key: '',
  website: '',
  plan: 'team',
});

/** An email's error, as an instruction, or none for an address that has its @. */
export const emailError = (value: string) =>
  value === '' || value.includes('@')
    ? null
    : 'Enter an email address, such as ada@example.com';
