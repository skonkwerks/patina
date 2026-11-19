import type { StatusTone } from '@skonkwerks/patina';

/** Where a project stands. */
export type ProjectStatus = 'onTrack' | 'atRisk' | 'blocked' | 'done';

/** One project of the sample tracker. Its data is made up and lives in the page for the visit. */
export type Project = Readonly<{
  id: string;
  name: string;
  lead: string;
  status: ProjectStatus;
  /** The due date, as an ISO calendar date (`2026-12-04`). */
  due: string;
  /** How much of the work is done, from 0 to 100. */
  progress: number;
  /** The budget, in US dollars. */
  budget: number;
  summary: string;
}>;

/** What a person enters for a project: everything but its id. */
export type ProjectDraft = Omit<Project, 'id'>;

/** Each status's words and the tone its chip takes. */
export const projectStatuses: Readonly<
  Record<ProjectStatus, { label: string; tone: StatusTone }>
> = {
  onTrack: { label: 'On track', tone: 'success' },
  atRisk: { label: 'At risk', tone: 'warning' },
  blocked: { label: 'Blocked', tone: 'error' },
  done: { label: 'Done', tone: 'neutral' },
};

/** The statuses in the order a person reads them. */
export const statusOrder: readonly ProjectStatus[] = [
  'onTrack',
  'atRisk',
  'blocked',
  'done',
];

/** Whether two drafts say the same, field by field; an emptied number equals another emptied one. */
export const isSameDraft = (a: ProjectDraft, b: ProjectDraft): boolean =>
  a.name === b.name &&
  a.lead === b.lead &&
  a.status === b.status &&
  a.due === b.due &&
  Object.is(a.progress, b.progress) &&
  Object.is(a.budget, b.budget) &&
  a.summary === b.summary;

/** How many projects stand in each status. */
export const countByStatus = (
  projects: readonly Project[],
): Readonly<Record<ProjectStatus, number>> => {
  const counts = { onTrack: 0, atRisk: 0, blocked: 0, done: 0 };
  for (const project of projects) {
    counts[project.status] += 1;
  }
  return counts;
};

const leads = [
  'Ana Ruiz',
  'Ben Okafor',
  'Chen Wei',
  'Dana Novak',
  'Eli Haddad',
  'Femi Adeyemi',
];

const names = [
  'Apollo',
  'Borealis',
  'Cascade',
  'Driftwood',
  'Ember',
  'Fjord',
  'Granite',
  'Harbor',
  'Iris',
  'Juniper',
  'Kestrel',
  'Lantern',
  'Meridian',
  'Nimbus',
  'Orchard',
  'Pinnacle',
  'Quarry',
  'Riverbend',
  'Sequoia',
  'Tundra',
  'Umber',
  'Vantage',
  'Willow',
  'Zephyr',
];

const summaries = [
  'Rebuild the onboarding flow around the new account model.',
  'Move the reporting jobs to the new data warehouse.',
  'Ship the mobile layout for the customer portal.',
  'Replace the billing provider before the contract ends.',
  'Add audit logs to every administrative action.',
  'Cut the median page load time in half.',
];

/** How the starting projects' statuses run: mostly on track, some at risk, a few blocked or done. */
const statusPattern: readonly ProjectStatus[] = [
  'onTrack',
  'onTrack',
  'atRisk',
  'onTrack',
  'done',
  'onTrack',
  'blocked',
  'atRisk',
];

/** An ISO calendar date some months after December 2026, so every project is still ahead. */
const dueDate = (index: number) => {
  const months = 11 + (index % 10);
  const year = 2026 + Math.floor(months / 12);
  const month = (months % 12) + 1;
  const day = 1 + ((index * 5) % 28);
  return `${String(year)}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
};

/** The tracker's starting projects: 24 of them, in every status. */
export const seedProjects: readonly Project[] = names.map((name, index) => {
  const status = statusPattern[index % statusPattern.length] ?? 'onTrack';
  return {
    id: name.toLowerCase(),
    name,
    lead: leads[index % leads.length] ?? 'Ana Ruiz',
    status,
    due: dueDate(index),
    progress: status === 'done' ? 100 : 5 + ((index * 37) % 90),
    budget: 5000 + ((index * 3100) % 60000),
    summary: summaries[index % summaries.length] ?? '',
  };
});
