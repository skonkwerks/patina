import type { GalleryHref } from './gallery.js';

/** One component the site's search finds, and where the site shows it. */
export type CatalogEntry = Readonly<{
  /** The component's name, as the package exports it, such as `AvatarGroup`. */
  name: string;
  /** The components used inside it or with it, which find it too, such as `Column` for `Table`. */
  parts?: readonly string[];
  /**
   * Other names for it, which find it too: what other libraries and people call it, such as
   * "modal" for `Dialog`.
   */
  aliases: readonly string[];
  /** The gallery page that shows it, or the sample app, whose shell is built from it. */
  page: GalleryHref | '/tracker';
  /** The title of the gallery page's section that shows it; none on the sample app. */
  section?: string;
}>;

/**
 * Every component the gallery shows, for the site's search, with the other names people look for
 * it by. A spec holds it to the package: every exported component is an entry or a part of one, or
 * waits in `notInGallery`, and every section named here is on its page.
 */
export const catalog: readonly CatalogEntry[] = [
  // Actions
  {
    name: 'Button',
    aliases: ['cta', 'submit', 'btn', 'action button', 'primary button'],
    page: '/components/actions',
    section: 'Button looks',
  },
  {
    name: 'IconButton',
    aliases: ['icon only button', 'close button', 'round button'],
    page: '/components/actions',
    section: 'Icon buttons and link buttons',
  },
  {
    name: 'LinkButton',
    aliases: ['anchor button', 'button link', 'navigation button'],
    page: '/components/actions',
    section: 'Icon buttons and link buttons',
  },
  {
    name: 'Toggle',
    parts: ['IconToggle'],
    aliases: ['toggle button', 'pressed button', 'on off button'],
    page: '/components/actions',
    section: 'Toggles',
  },
  {
    name: 'ToggleGroup',
    aliases: ['segmented control', 'button group'],
    page: '/components/actions',
    section: 'Toggles',
  },
  {
    name: 'SplitButton',
    aliases: ['dropdown button', 'menu button'],
    page: '/components/actions',
    section: 'Split button',
  },
  {
    name: 'Menu',
    parts: [
      'MenuItem',
      'MenuSeparator',
      'MenuTrigger',
      'Submenu',
      'SubmenuTrigger',
    ],
    aliases: ['dropdown menu', 'context menu', 'popup menu', 'menu button'],
    page: '/components/actions',
    section: 'Menus',
  },
  {
    name: 'ActionMenu',
    aliases: ['kebab', 'meatball', 'ellipsis', 'overflow menu', 'more actions'],
    page: '/components/actions',
    section: 'Menus',
  },
  {
    name: 'Toolbar',
    parts: ['ToolbarGroup'],
    aliases: ['action bar', 'button bar', 'formatting bar'],
    page: '/components/actions',
    section: 'Toolbar',
  },
  {
    name: 'Link',
    aliases: ['anchor', 'hyperlink', 'href'],
    page: '/components/actions',
    section: 'Links and files',
  },
  {
    name: 'FilePicker',
    parts: ['FilePickerButton'],
    aliases: ['file input', 'file upload', 'upload button', 'browse files'],
    page: '/components/actions',
    section: 'Links and files',
  },
  // Selectors
  {
    name: 'Checkbox',
    parts: ['CheckboxGroup'],
    aliases: ['check box', 'tick box', 'checkmark'],
    page: '/components/choices',
    section: 'Checkboxes',
  },
  {
    name: 'RadioGroup',
    parts: ['Radio'],
    aliases: ['radio button', 'options', 'single choice'],
    page: '/components/choices',
    section: 'Radio groups',
  },
  {
    name: 'Switch',
    aliases: ['toggle switch', 'on off', 'toggle'],
    page: '/components/choices',
    section: 'Switches',
  },
  {
    name: 'Select',
    aliases: ['dropdown', 'picker', 'selectbox'],
    page: '/components/choices',
    section: 'Selects and combo boxes',
  },
  {
    name: 'ComboBox',
    aliases: [
      'autocomplete',
      'auto complete',
      'typeahead',
      'autosuggest',
      'searchable select',
    ],
    page: '/components/choices',
    section: 'Selects and combo boxes',
  },
  {
    name: 'StarRating',
    aliases: ['stars', 'rating', 'review score', 'rate'],
    page: '/components/choices',
    section: 'Star ratings',
  },
  {
    name: 'MultiSelect',
    aliases: ['multiple select', 'multi select', 'checkbox dropdown'],
    page: '/components/choices',
    section: 'Multiple selects',
  },
  {
    name: 'ListBox',
    parts: ['ListBoxItem', 'ListBoxSection'],
    aliases: ['list box', 'option list', 'selectable list'],
    page: '/components/choices',
    section: 'List boxes and tags',
  },
  {
    name: 'TagGroup',
    parts: ['Tag'],
    aliases: ['tags', 'chips', 'labels', 'pills', 'tag list'],
    page: '/components/choices',
    section: 'List boxes and tags',
  },
  {
    name: 'Slider',
    aliases: ['range', 'range slider', 'range input', 'scrubber'],
    page: '/components/choices',
    section: 'Sliders',
  },
  // Collections
  {
    name: 'Table',
    parts: ['TableHeader', 'TableBody', 'Column', 'Row', 'Cell'],
    aliases: [
      'data table',
      'datatable',
      'data grid',
      'datagrid',
      'spreadsheet',
    ],
    page: '/components/collections',
    section: 'A table with search, sorting, pages and preferences',
  },
  {
    name: 'Pagination',
    aliases: ['pager', 'paging', 'page numbers', 'pages'],
    page: '/components/collections',
    section: 'A table with search, sorting, pages and preferences',
  },
  {
    name: 'TextFilter',
    aliases: ['filter', 'table filter', 'filter input', 'search filter'],
    page: '/components/collections',
    section: 'A table with search, sorting, pages and preferences',
  },
  {
    name: 'PropertyFilter',
    aliases: [
      'filter builder',
      'query builder',
      'advanced filter',
      'faceted search',
      'table filter',
    ],
    page: '/components/collections',
    section: 'A table with a property filter',
  },
  {
    name: 'CollectionPreferences',
    aliases: ['table settings', 'column settings', 'page size', 'preferences'],
    page: '/components/collections',
    section: 'A table with search, sorting, pages and preferences',
  },
  {
    name: 'GridList',
    parts: [
      'GridListItem',
      'GridListSection',
      'GridListLoadMore',
      'GridListDropIndicator',
    ],
    aliases: ['list view', 'listview', 'interactive list', 'card list'],
    page: '/components/collections',
    section: 'Rows in a grid list',
  },
  {
    name: 'GridListRow',
    aliases: ['list row', 'row with actions', 'list item'],
    page: '/components/collections',
    section: 'Rows in a grid list',
  },
  {
    name: 'RowTile',
    aliases: ['media object', 'row content', 'list item layout'],
    page: '/components/collections',
    section: 'Rows in a grid list',
  },
  {
    name: 'GridListTile',
    aliases: ['tiles', 'cards', 'card grid', 'thumbnails', 'gallery grid'],
    page: '/components/collections',
    section: 'Tiles',
  },
  {
    name: 'Tree',
    parts: ['TreeItem'],
    aliases: ['tree view', 'treeview', 'file tree', 'hierarchy', 'nested list'],
    page: '/components/collections',
    section: 'Tree',
  },
  {
    name: 'PropertyList',
    aliases: ['description list', 'key value', 'definition list', 'details'],
    page: '/components/collections',
    section: 'Property list and inline metadata',
  },
  {
    name: 'InlineMetadata',
    aliases: ['metadata', 'meta line', 'byline', 'inline details'],
    page: '/components/collections',
    section: 'Property list and inline metadata',
  },
  // Colors
  {
    name: 'ColorPicker',
    aliases: ['colour picker', 'color chooser', 'color selector'],
    page: '/components/colors',
    section: 'Color pickers',
  },
  {
    name: 'ColorArea',
    aliases: ['saturation', 'color square', 'color plane'],
    page: '/components/colors',
    section: 'Wheels and areas',
  },
  {
    name: 'ColorWheel',
    aliases: ['hue wheel', 'color circle', 'colour wheel'],
    page: '/components/colors',
    section: 'Wheels and areas',
  },
  {
    name: 'ColorSlider',
    aliases: ['hue slider', 'alpha slider', 'opacity slider'],
    page: '/components/colors',
    section: 'Color sliders',
  },
  {
    name: 'ColorField',
    aliases: ['hex input', 'hex field', 'color input', 'colour input'],
    page: '/components/colors',
    section: 'Color fields',
  },
  {
    name: 'ColorSwatch',
    aliases: ['swatch', 'color chip', 'color sample'],
    page: '/components/colors',
    section: 'Swatches',
  },
  {
    name: 'ColorSwatchPicker',
    parts: ['ColorSwatchPickerItem'],
    aliases: ['swatch picker', 'color palette', 'preset colors'],
    page: '/components/colors',
    section: 'Swatches',
  },
  // Dates and times
  {
    name: 'DateField',
    aliases: ['date input', 'date entry'],
    page: '/components/dates',
    section: 'Date and time fields',
  },
  {
    name: 'TimeField',
    aliases: ['time input', 'time picker', 'clock'],
    page: '/components/dates',
    section: 'Date and time fields',
  },
  {
    name: 'DatePicker',
    aliases: ['datepicker', 'calendar input', 'date selector'],
    page: '/components/dates',
    section: 'Date pickers',
  },
  {
    name: 'DateRangePicker',
    aliases: ['date range', 'range picker', 'period', 'start end dates'],
    page: '/components/dates',
    section: 'Date pickers',
  },
  {
    name: 'Calendar',
    aliases: ['month view', 'date grid', 'month calendar'],
    page: '/components/dates',
    section: 'Calendars',
  },
  {
    name: 'RangeCalendar',
    aliases: ['range calendar', 'date range calendar'],
    page: '/components/dates',
    section: 'Calendars',
  },
  {
    name: 'TimeRangePicker',
    aliases: [
      'time range',
      'date range picker',
      'relative time',
      'absolute time',
      'date time range picker',
      'time filter',
      'period',
      'last 7 days',
    ],
    page: '/components/timerange',
    section: 'Relative and absolute ranges',
  },
  // Forms
  {
    name: 'Form',
    aliases: ['validation', 'form validation', 'submit form'],
    page: '/components/forms',
    section: 'A form',
  },
  {
    name: 'InfoButton',
    aliases: ['help button', 'info icon', 'help', 'more info', 'question mark'],
    page: '/components/forms',
    section: 'A form',
  },
  // Text and numbers
  {
    name: 'TextField',
    aliases: ['input', 'text input', 'text box', 'textbox', 'input field'],
    page: '/components/text',
    section: 'Text fields',
  },
  {
    name: 'TextArea',
    aliases: ['textarea', 'multiline', 'multi line input', 'comment box'],
    page: '/components/text',
    section: 'Text areas',
  },
  {
    name: 'TextDropArea',
    aliases: ['text drop', 'drop text', 'paste area'],
    page: '/components/text',
    section: 'Text areas',
  },
  {
    name: 'NumberField',
    aliases: ['number input', 'numeric input', 'spinbutton', 'quantity'],
    page: '/components/text',
    section: 'Numbers',
  },
  {
    name: 'SearchField',
    aliases: ['search', 'search box', 'search input', 'search bar'],
    page: '/components/text',
    section: 'Search',
  },
  {
    name: 'TokenField',
    parts: ['Token', 'TokenFieldValue'],
    aliases: ['tags input', 'chips input', 'multi value input', 'recipients'],
    page: '/components/text',
    section: 'Tokens',
  },
  // Media and files
  {
    name: 'MediaViewer',
    parts: ['MediaViewerDialog'],
    aliases: ['lightbox', 'image viewer', 'photo viewer', 'zoom'],
    page: '/components/media',
    section: 'Media viewer',
  },
  {
    name: 'MediaStrip',
    parts: ['MediaStripItem'],
    aliases: ['filmstrip', 'film strip', 'thumbnail strip', 'image strip'],
    page: '/components/media',
    section: 'Media strip',
  },
  {
    name: 'ZoomablePicture',
    parts: ['ZoomablePictureGroup'],
    aliases: ['zoom', 'pan and zoom', 'image compare', 'side by side', 'pinch'],
    page: '/components/media',
    section: 'Pictures side by side',
  },
  {
    name: 'SelectionTray',
    aliases: [
      'compare tray',
      'compare bar',
      'action bar',
      'selection bar',
      'basket',
    ],
    page: '/components/media',
    section: 'Selection tray',
  },
  {
    name: 'IconMark',
    aliases: ['icon badge', 'overlay icon', 'status icon'],
    page: '/components/media',
    section: 'Media strip',
  },
  {
    name: 'ImageOverlay',
    aliases: ['overlay', 'image caption', 'caption overlay', 'scrim'],
    page: '/components/media',
    section: 'Media strip',
  },
  {
    name: 'PanScroll',
    aliases: ['horizontal scroll', 'drag scroll', 'scroll sideways', 'pan'],
    page: '/components/media',
    section: 'A strip that scrolls sideways',
  },
  {
    name: 'Carousel',
    aliases: ['slideshow', 'slide show', 'image carousel', 'swiper', 'slides'],
    page: '/components/media',
    section: 'Carousel',
  },
  {
    name: 'DropZone',
    aliases: ['drop zone', 'file drop', 'upload area', 'drag drop upload'],
    page: '/components/media',
    section: 'Dropping files',
  },
  {
    name: 'DropTarget',
    aliases: ['drop target', 'drag drop', 'drop area'],
    page: '/components/media',
    section: 'Dropping files',
  },
  {
    name: 'FileTrigger',
    aliases: ['folder picker', 'directory picker', 'choose folder'],
    page: '/components/media',
    section: 'Choosing a folder',
  },
  // Navigation
  {
    name: 'Breadcrumbs',
    parts: ['Breadcrumb', 'BreadcrumbLink'],
    aliases: ['breadcrumb trail', 'crumbs', 'path', 'trail'],
    page: '/components/navigation',
    section: 'Breadcrumbs',
  },
  {
    name: 'Tabs',
    parts: ['Tab', 'TabList', 'TabPanel'],
    aliases: ['tab bar', 'tabbar', 'tab strip', 'tabbed panels'],
    page: '/components/navigation',
    section: 'Tabs',
  },
  {
    name: 'Disclosure',
    parts: ['DisclosureGroup', 'DisclosureHeader', 'DisclosurePanel'],
    aliases: [
      'accordion',
      'collapse',
      'collapsible',
      'expander',
      'expandable',
      'show more',
    ],
    page: '/components/navigation',
    section: 'Disclosures',
  },
  {
    name: 'Header',
    aliases: ['page header', 'section header', 'heading', 'title bar'],
    page: '/components/navigation',
    section: 'Section header',
  },
  {
    name: 'NavigationTree',
    parts: [
      'NavigationTreeHeader',
      'NavigationTreeLink',
      'NavigationTreeSection',
    ],
    aliases: ['nav', 'side nav', 'sidenav', 'navigation menu', 'nav tree'],
    page: '/components/navigation',
    section: 'Navigation tree',
  },
  {
    name: 'Hero',
    aliases: [
      'hero banner',
      'hero section',
      'banner',
      'jumbotron',
      'splash',
      'masthead',
    ],
    page: '/components/layout',
    section: 'Hero',
  },
  {
    name: 'ScrollArea',
    aliases: [
      'scrollbar',
      'scroll bar',
      'overlay scrollbar',
      'scroll view',
      'scroller',
    ],
    page: '/components/layout',
    section: 'Scroll area',
  },
  {
    name: 'Separator',
    aliases: ['divider', 'horizontal rule', 'hr', 'rule'],
    page: '/components/layout',
    section: 'Separators',
  },
  {
    name: 'InlineSeparator',
    aliases: ['dot separator', 'middot', 'pipe', 'bullet separator', 'slash'],
    page: '/components/layout',
    section: 'Separators',
  },
  {
    name: 'CommandPalette',
    aliases: ['command menu', 'cmdk', 'spotlight', 'quick open', 'launcher'],
    page: '/components/navigation',
    section: 'Command palette',
  },
  // Overlays
  {
    name: 'Dialog',
    parts: ['DialogTrigger', 'DialogModal', 'DialogCancel'],
    aliases: ['modal', 'popup', 'pop up', 'window', 'drawer', 'sheet'],
    page: '/components/overlays',
    section: 'Dialogs',
  },
  {
    name: 'AlertDialog',
    aliases: ['confirm dialog', 'confirmation dialog', 'are you sure'],
    page: '/components/overlays',
    section: 'Confirmations',
  },
  {
    name: 'Confirmation',
    aliases: ['confirm', 'inline confirm', 'double check'],
    page: '/components/overlays',
    section: 'Confirmations',
  },
  {
    name: 'Stepper',
    aliases: ['wizard', 'steps', 'step indicator', 'multi step form'],
    page: '/components/overlays',
    section: 'A dialog of steps',
  },
  {
    name: 'Popover',
    aliases: ['pop over', 'flyout', 'popup panel', 'dropdown panel'],
    page: '/components/overlays',
    section: 'Popovers and tooltips',
  },
  {
    name: 'Tooltip',
    parts: ['TooltipTrigger'],
    aliases: ['tool tip', 'hint', 'hover text', 'title text'],
    page: '/components/overlays',
    section: 'Popovers and tooltips',
  },
  // Status
  {
    name: 'Alert',
    aliases: ['banner', 'callout', 'notice', 'message', 'flash message'],
    page: '/components/status',
    section: 'Alerts',
  },
  {
    name: 'ToastRegion',
    aliases: ['toast', 'snackbar', 'notification', 'popup message'],
    page: '/components/status',
    section: 'Toasts',
  },
  {
    name: 'Chip',
    aliases: ['badge', 'tag', 'pill', 'label', 'lozenge', 'status label'],
    page: '/components/status',
    section: 'Chips, counts and details',
  },
  {
    name: 'Count',
    aliases: ['counter', 'badge count', 'number badge', 'notification count'],
    page: '/components/status',
    section: 'Chips, counts and details',
  },
  {
    name: 'StateDetails',
    aliases: ['status details', 'status text', 'state'],
    page: '/components/status',
    section: 'Chips, counts and details',
  },
  {
    name: 'EmptyState',
    aliases: ['empty', 'blank slate', 'zero state', 'no results', 'no data'],
    page: '/components/status',
    section: 'Empty, reading and failed',
  },
  {
    name: 'LoadStatus',
    parts: ['LoadFailure'],
    aliases: ['loading state', 'error state', 'failed', 'retry'],
    page: '/components/status',
    section: 'Empty, reading and failed',
  },
  {
    name: 'Spinner',
    parts: ['PendingStatus', 'SpinnerProvider'],
    aliases: ['loader', 'loading', 'throbber', 'busy indicator', 'pending'],
    page: '/components/status',
    section: 'Spinners',
  },
  {
    name: 'ProgressBar',
    aliases: ['progress', 'loading bar', 'progress indicator'],
    page: '/components/status',
    section: 'Progress, meters and gauges',
  },
  {
    name: 'Meter',
    aliases: ['level', 'usage bar', 'capacity', 'quota'],
    page: '/components/status',
    section: 'Progress, meters and gauges',
  },
  {
    name: 'Gauge',
    aliases: ['dial', 'radial meter', 'speedometer', 'donut'],
    page: '/components/status',
    section: 'Progress, meters and gauges',
  },
  // Dashboard
  {
    name: 'Stat',
    parts: ['StatGroup'],
    aliases: [
      'statistic',
      'KPI',
      'metric',
      'figure',
      'key figure',
      'stat card',
      'scorecard',
      'number tile',
    ],
    page: '/components/dashboard',
    section: 'Stat grid',
  },
  {
    name: 'Pipeline',
    aliases: ['stages', 'funnel', 'workflow stages', 'flow', 'process'],
    page: '/components/dashboard',
    section: 'Stages',
  },
  {
    name: 'SegmentedBar',
    aliases: [
      'stacked bar',
      'composition',
      'breakdown',
      'proportion bar',
      'distribution',
      'segments',
    ],
    page: '/components/dashboard',
    section: 'Segmented bar',
  },
  {
    name: 'Board',
    parts: ['BoardItem', 'BoardPalette'],
    aliases: [
      'dashboard layout',
      'dashboard builder',
      'draggable grid',
      'drag and drop dashboard',
      'grid layout',
      'widgets',
      'items palette',
      'saved layout',
      'rearrange charts',
      'resizable panels',
    ],
    page: '/components/dashboard',
    section: 'A board people arrange',
  },
  {
    name: 'CartesianChart',
    aliases: [
      'chart',
      'line chart',
      'area chart',
      'bar chart',
      'column chart',
      'time series',
      'graph',
      'plot',
      'threshold',
      'stacked chart',
      'horizontal bar chart',
      'scatter plot',
      'bubble chart',
      'error bars',
      'band',
      'range area',
      'zoom',
    ],
    page: '/components/dashboard',
    section: 'Line chart',
  },
  {
    name: 'PieChart',
    aliases: [
      'pie chart',
      'donut chart',
      'doughnut chart',
      'ring chart',
      'chart',
      'parts of a whole',
      'share',
      'percentage',
      'breakdown',
      'composition',
    ],
    page: '/components/dashboard',
    section: 'Pie chart',
  },
  {
    name: 'LaneChart',
    aliases: [
      'lane chart',
      'swimlane chart',
      'step chart',
      'state timeline',
      'levels over time',
      'chart',
    ],
    page: '/components/dashboard',
    section: 'Swimlane chart',
  },
  {
    name: 'TimelineChart',
    aliases: [
      'timeline',
      'timeline chart',
      'gantt',
      'gantt chart',
      'schedule',
      'waterfall chart',
      'trace view',
      'duration chart',
      'chart',
    ],
    page: '/components/dashboard',
    section: 'Timeline chart',
  },
  {
    name: 'Sparkline',
    aliases: ['spark line', 'trend line', 'mini chart', 'micro chart', 'trend'],
    page: '/components/dashboard',
    section: 'Sparklines',
  },
  // People
  {
    name: 'Avatar',
    aliases: [
      'profile picture',
      'profile photo',
      'user picture',
      'user icon',
      'initials',
      'presence',
    ],
    page: '/components/people',
    section: 'Avatars',
  },
  {
    name: 'AvatarGroup',
    aliases: ['facepile', 'face pile', 'avatar stack', 'stacked avatars'],
    page: '/components/people',
    section: 'Avatar groups',
  },
  // The sample app's shell
  {
    name: 'AppShell',
    aliases: ['layout', 'app layout', 'shell', 'scaffold', 'frame'],
    page: '/components/layout',
    section: 'App shell',
  },
  {
    name: 'Sidebar',
    parts: ['SidebarGroup', 'SidebarHeader', 'SidebarItem'],
    aliases: ['side bar', 'side nav', 'navigation drawer', 'nav rail', 'rail'],
    page: '/tracker',
  },
  {
    name: 'Page',
    aliases: ['page layout', 'page container', 'content area'],
    page: '/components/layout',
    section: 'Page',
  },
  {
    name: 'ThemeMode',
    aliases: ['dark mode', 'light mode', 'theme toggle', 'color scheme'],
    page: '/components/themes',
    section: 'Light and dark',
  },
  {
    name: 'ThemePicker',
    aliases: ['color theme', 'theme switcher', 'palette', 'skin'],
    page: '/components/themes',
    section: 'Theme picker',
  },
  {
    name: 'ThemeSwatch',
    aliases: ['theme preview', 'theme colors', 'theme selector'],
    page: '/components/themes',
    section: 'Built-in themes',
  },
  // Hooks
  {
    name: 'useCollection',
    aliases: [
      'table search',
      'client side sorting',
      'collection hook',
      'filter and sort',
      'data grid',
    ],
    page: '/components/hooks',
    section: 'Table data',
  },
  {
    name: 'useSidePanel',
    parts: ['useSidePanelHold', 'useCloseSidePanelWhenGone'],
    aliases: ['side panel', 'drawer', 'help panel', 'split panel', 'inspector'],
    page: '/components/hooks',
    section: 'Side panel',
  },
  {
    name: 'useCarouselState',
    parts: ['useCarouselKeyboard'],
    aliases: ['carousel state', 'current slide', 'slideshow state'],
    page: '/components/hooks',
    section: 'Carousel state',
  },
  {
    name: 'useFileDrop',
    aliases: [
      'drop files on a list',
      'file drag and drop',
      'upload by dropping',
    ],
    page: '/components/hooks',
    section: 'Dropped files',
  },
  {
    name: 'useDragAndDrop',
    aliases: ['dnd', 'sortable', 'reorder', 'drag to reorder', 'drag and drop'],
    page: '/components/hooks',
    section: 'Reordering',
  },
  {
    name: 'useSidebar',
    aliases: ['sidebar state', 'collapsed sidebar'],
    page: '/components/hooks',
  },
];

/**
 * The exported components the gallery does not show yet, so the search has nowhere to take anyone:
 * each waits for an example of its own. `I18nProvider` draws nothing; it gives the components
 * below it their locale and their words.
 */
export const notInGallery: readonly string[] = [
  'ColorLabelPicker',
  'I18nProvider',
  'SidePanel',
  'SidePanelProvider',
];
