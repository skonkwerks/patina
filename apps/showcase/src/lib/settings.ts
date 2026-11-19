/** The sample tracker's settings: the visitor's profile and what the tracker emails them. */
export type Settings = Readonly<{
  name: string;
  email: string;
  timeZone: string;
  weekStart: 'monday' | 'sunday';
  emailsDigest: boolean;
  emailsMentions: boolean;
}>;

/** The settings a visit starts with. */
export const defaultSettings = (): Settings => ({
  name: 'Ana Ruiz',
  email: 'ana@example.com',
  timeZone: 'Europe/Madrid',
  weekStart: 'monday',
  emailsDigest: true,
  emailsMentions: false,
});

/** The time zones the settings offer, each with the city it is named for. */
export const timeZones = [
  { id: 'America/Los_Angeles', name: 'Los Angeles' },
  { id: 'America/New_York', name: 'New York' },
  { id: 'Europe/London', name: 'London' },
  { id: 'Europe/Madrid', name: 'Madrid' },
  { id: 'Asia/Singapore', name: 'Singapore' },
  { id: 'Australia/Sydney', name: 'Sydney' },
] as const;

/** Whether two settings say the same, field by field. */
export const isSameSettings = (a: Settings, b: Settings): boolean =>
  a.name === b.name &&
  a.email === b.email &&
  a.timeZone === b.timeZone &&
  a.weekStart === b.weekStart &&
  a.emailsDigest === b.emailsDigest &&
  a.emailsMentions === b.emailsMentions;
