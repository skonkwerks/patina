/** React Aria's documentation, which it publishes in Markdown too. */
export const REACT_ARIA = 'https://react-aria.adobe.com';

/**
 * The page of React Aria's documentation for the component each of Patina's is built on, where it
 * has one: its behavior is described there, and React Aria publishes each page in Markdown.
 */
export const REACT_ARIA_PAGES: Readonly<Record<string, string>> = {
  ...Object.fromEntries(
    [
      'Breadcrumbs',
      'Button',
      'Calendar',
      'Checkbox',
      'ColorArea',
      'ColorField',
      'ColorPicker',
      'ColorSlider',
      'ColorSwatch',
      'ColorSwatchPicker',
      'ColorWheel',
      'ComboBox',
      'DateField',
      'DatePicker',
      'DateRangePicker',
      'Disclosure',
      'DropZone',
      'FileTrigger',
      'Form',
      'GridList',
      'Link',
      'ListBox',
      'Menu',
      'Meter',
      'NavigationTree',
      'NumberField',
      'Popover',
      'ProgressBar',
      'RadioGroup',
      'RangeCalendar',
      'SearchField',
      'Select',
      'Separator',
      'Slider',
      'Switch',
      'Table',
      'Tabs',
      'TagGroup',
      'TextField',
      'TimeField',
      'TokenField',
      'Toolbar',
      'Tooltip',
      'Tree',
    ].map((name) => [name, name]),
  ),
  ActionMenu: 'Menu',
  AlertDialog: 'Modal',
  CommandPalette: 'Autocomplete',
  Dialog: 'Modal',
  DropTarget: 'DropZone',
  GridListRow: 'GridList',
  GridListTile: 'GridList',
  IconButton: 'Button',
  LinkButton: 'Link',
  OneTimeCodeField: 'TextField',
  PasswordField: 'TextField',
  TextArea: 'TextField',
  ToastRegion: 'Toast',
  Toggle: 'ToggleButton',
  ToggleGroup: 'ToggleButtonGroup',
};

/** Says which React Aria component one of Patina's is built on, with a link to its page. */
export const builtOn = (name: string) => {
  const page = REACT_ARIA_PAGES[name];
  return page === undefined
    ? undefined
    : `Built on React Aria's [${page}](${REACT_ARIA}/${page}.md).`;
};

/**
 * The address of React Aria's own page about what a component's page describes, or nothing for one
 * that is all Patina's: the page its `inherited` text links to, or the one of the component it is
 * built on.
 */
export const reactAriaAddress = ({
  name,
  inherited = '',
}: Readonly<{ name: string; inherited?: string }>) => {
  const [, linked] =
    /https:\/\/react-aria\.adobe\.com\/([^)]+)/.exec(inherited) ?? [];
  const page = linked ?? REACT_ARIA_PAGES[name];
  return page === undefined ? undefined : (`${REACT_ARIA}/${page}` as const);
};
