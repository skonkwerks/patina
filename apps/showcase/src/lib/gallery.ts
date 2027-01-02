/** The gallery's pages, one per group of components, in the order the sidebar and the gallery list them. */
export const galleryGroups = [
  {
    href: '/components/actions',
    title: 'Actions',
    description: 'Buttons, toggles, split buttons, menus and toolbars',
  },
  {
    href: '/components/text',
    title: 'Text and numbers',
    description: 'Text fields, text areas, number and search fields, tokens',
  },
  {
    href: '/components/choices',
    title: 'Selectors',
    description:
      'Checkboxes, radio groups, switches, selects, combo boxes, sliders',
  },
  {
    href: '/components/dates',
    title: 'Dates and times',
    description: 'Date and time fields, date pickers, calendars',
  },
  {
    href: '/components/timerange',
    title: 'Time range',
    description:
      'The range a page of charts covers, relative to now or between two times',
  },
  {
    href: '/components/colors',
    title: 'Colors',
    description: 'Color pickers, areas, wheels, sliders and swatches',
  },
  {
    href: '/components/themes',
    title: 'Themes',
    description:
      'The built-in color themes, a theme picker, and light and dark',
  },
  {
    href: '/components/forms',
    title: 'Forms',
    description:
      'A form with validation, its outcome and its actions, and field help',
  },
  {
    href: '/components/collections',
    title: 'Collections',
    description: 'Tables, grid lists, trees, pagination and property lists',
  },
  {
    href: '/components/layout',
    title: 'Layout',
    description:
      'The app shell, pages, heroes, cards, scroll areas and separators',
  },
  {
    href: '/components/navigation',
    title: 'Navigation',
    description:
      'Breadcrumbs, tabs, disclosures, headers and the command palette',
  },
  {
    href: '/components/overlays',
    title: 'Overlays',
    description: 'Dialogs, alert dialogs, steps, popovers and tooltips',
  },
  {
    href: '/components/status',
    title: 'Status',
    description:
      'Alerts, toasts, chips, empty and loading states, meters and gauges',
  },
  {
    href: '/components/dashboard',
    title: 'Dashboard',
    description: 'Stats, trends, stages and the parts of a whole',
  },
  {
    href: '/components/people',
    title: 'People',
    description: 'Avatars and avatar groups, with presence',
  },
  {
    href: '/components/media',
    title: 'Media and files',
    description:
      'Media viewers, strips, carousels, pictures compared, a tray of what was picked, drop zones and file pickers',
  },
  {
    href: '/components/hooks',
    title: 'Hooks',
    description:
      'Table data, the side panel, carousel state, dropped files and reordering',
  },
] as const;

/** The address of one gallery page. */
export type GalleryHref = (typeof galleryGroups)[number]['href'];

/**
 * A gallery section's id, from its title, for a link to it (`/components/people#avatar-groups`):
 * lowercase, each run of other characters one hyphen.
 */
export const sectionId = (title: string) =>
  title
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, '-')
    .replaceAll(/^-|-$/g, '');
