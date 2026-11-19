import type { Selection } from 'react-aria-components';

import type { MultiSelectOption } from '@skonkwerks/patina';

/** One option of a list: its id and its name. */
export type Option = { id: string; name: string };

/** The width of one field on the page. */
export const FIELD = 'w-72';

export const regions: Option[] = [
  { id: 'us-east', name: 'US East' },
  { id: 'us-west', name: 'US West' },
  { id: 'eu-central', name: 'EU Central' },
  { id: 'eu-west', name: 'EU West' },
  { id: 'ap-south', name: 'Asia Pacific South' },
];

export const channels: Option[] = [
  { id: 'email', name: 'Email' },
  { id: 'sms', name: 'Text message' },
  { id: 'push', name: 'Push notification' },
];

export const teams: MultiSelectOption[] = [
  { id: 'design', label: 'Design' },
  { id: 'engineering', label: 'Engineering' },
  { id: 'marketing', label: 'Marketing' },
  { id: 'research', label: 'Research' },
  { id: 'sales', label: 'Sales' },
  { id: 'support', label: 'Support' },
];

export const flavors: Option[] = [
  { id: 'chocolate', name: 'Chocolate' },
  { id: 'mint', name: 'Mint' },
  { id: 'strawberry', name: 'Strawberry' },
  { id: 'vanilla', name: 'Vanilla' },
];

export const labels: Option[] = [
  { id: 'bug', name: 'Bug' },
  { id: 'design', name: 'Design' },
  { id: 'docs', name: 'Documentation' },
  { id: 'urgent', name: 'Urgent' },
];

/** The names of the options a selection holds, in the options' order. */
export const namesOf = (options: readonly Option[], selection: Selection) =>
  options
    .filter((option) => selection === 'all' || selection.has(option.id))
    .map((option) => option.name);
