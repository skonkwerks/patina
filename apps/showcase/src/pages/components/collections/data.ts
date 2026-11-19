/** The made-up records the collections page shows. */

export type OrderStatus = 'Delivered' | 'Shipped' | 'Processing' | 'Returned';

export type Order = {
  id: string;
  customer: string;
  status: OrderStatus;
  /** The day it was placed, as an ISO date, so it sorts in order as text. */
  placed: string;
  total: number;
};

const customers = [
  'Northwind Traders',
  'Contoso',
  'Fabrikam',
  'Tailspin Toys',
  'Wingtip Toys',
  'Adventure Works',
  'Blue Yonder Airlines',
];

const statuses: readonly OrderStatus[] = [
  'Delivered',
  'Shipped',
  'Processing',
  'Delivered',
  'Returned',
];

/** Twenty-eight orders, numbered 5001 to 5028, from seven customers in turn. */
export const orders: readonly Order[] = Array.from(
  { length: 28 },
  (_, index) => ({
    id: String(5001 + index),
    customer: customers[index % customers.length] ?? 'Contoso',
    status: statuses[index % statuses.length] ?? 'Processing',
    placed: `2026-10-${String((index % 28) + 1).padStart(2, '0')}`,
    total: ((index * 7919) % 4800) + 120,
  }),
);

export type Member = { id: string; name: string; role: string; team: string };

export const members: readonly Member[] = [
  { id: 'ana', name: 'Ana Silva', role: 'Designer', team: 'Product' },
  { id: 'ben', name: 'Ben Okafor', role: 'Engineer', team: 'Platform' },
  { id: 'chen', name: 'Chen Wei', role: 'Engineer', team: 'Product' },
  { id: 'dana', name: 'Dana Reyes', role: 'Manager', team: 'Operations' },
  { id: 'eli', name: 'Eli Novak', role: 'Analyst', team: 'Finance' },
];

export type FileKind = 'PDF' | 'Spreadsheet' | 'Image' | 'Document';

export type ProjectFile = {
  id: string;
  name: string;
  kind: FileKind;
  size: string;
  modified: string;
  isDraft: boolean;
};

export const files: readonly ProjectFile[] = [
  {
    id: 'brief',
    name: 'Launch brief.pdf',
    kind: 'PDF',
    size: '1.2 MB',
    modified: 'Nov 14',
    isDraft: true,
  },
  {
    id: 'budget',
    name: 'Budget 2027.xlsx',
    kind: 'Spreadsheet',
    size: '86 KB',
    modified: 'Nov 12',
    isDraft: false,
  },
  {
    id: 'logo',
    name: 'Logo.svg',
    kind: 'Image',
    size: '14 KB',
    modified: 'Nov 3',
    isDraft: false,
  },
  {
    id: 'notes',
    name: 'Meeting notes.docx',
    kind: 'Document',
    size: '32 KB',
    modified: 'Oct 29',
    isDraft: true,
  },
];

export type LaunchStep = { id: string; name: string };

export const launchSteps: readonly LaunchStep[] = [
  { id: 'brief', name: 'Draft the brief' },
  { id: 'review', name: 'Review with the team' },
  { id: 'design', name: 'Design the pages' },
  { id: 'publish', name: 'Publish' },
];

export type Server = { id: string; name: string; region: string };

export const servers: readonly Server[] = [
  { id: 'web-1', name: 'web-1', region: 'Frankfurt' },
  { id: 'web-2', name: 'web-2', region: 'Dublin' },
  { id: 'db-1', name: 'db-1', region: 'Frankfurt' },
  { id: 'cache-1', name: 'cache-1', region: 'Virginia' },
  { id: 'queue-1', name: 'queue-1', region: 'Oregon' },
  { id: 'search-1', name: 'search-1', region: 'Tokyo' },
];
