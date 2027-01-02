import type { GalleryHref } from '../gallery.js';
import type { ComponentApi } from '../properties.js';
import type { Code } from './code.js';

/** The components with a page of their own, by its name in the address. */
export type ComponentSlug =
  | 'cartesianchart'
  | 'linechart'
  | 'areachart'
  | 'arearangechart'
  | 'columnchart'
  | 'barchart'
  | 'scatterchart'
  | 'bubblechart'
  | 'piechart'
  | 'heatmapchart'
  | 'lanechart'
  | 'timelinechart'
  | 'segmentedbar'
  | 'gauge'
  | 'sparkline'
  | 'stat'
  | 'pipeline'
  | 'board'
  | 'timerangepicker'
  | 'carousel'
  | 'mediaviewer'
  | 'zoomablepicture'
  | 'maskpainter'
  | 'selectiontray'
  | 'usecollection'
  | 'pagination'
  | 'textfilter'
  | 'propertyfilter'
  | 'collectionpreferences'
  | 'multiselect'
  | 'header'
  | 'navigationtree'
  | 'stepper'
  | 'commandpalette'
  | 'appshell'
  | 'sidebar'
  | 'sidepanel'
  | 'filepicker'
  | 'dropzone'
  | 'textdroparea'
  | 'mediastrip'
  | 'starrating'
  | 'alert'
  | 'alertdialog'
  | 'emptystate'
  | 'loadstatus'
  | 'statedetails'
  | 'actionmenu'
  | 'splitbutton'
  | 'infobutton'
  | 'avatar'
  | 'chip'
  | 'skeleton'
  | 'card'
  | 'keyboard'
  | 'previewtrigger'
  | 'copybutton'
  | 'codeblock'
  | 'imagecomparison'
  | 'splitpanes'
  | 'count'
  | 'propertylist'
  | 'inlinemetadata'
  | 'gridlistrow'
  | 'iconmark'
  | 'imageoverlay'
  | 'hero'
  | 'page'
  | 'themepicker'
  | 'themeswatch'
  | 'thememode'
  | 'spinner'
  | 'scrollarea'
  | 'panscroll'
  | 'button'
  | 'iconbutton'
  | 'linkbutton'
  | 'link'
  | 'toggle'
  | 'togglegroup'
  | 'menu'
  | 'toolbar'
  | 'checkbox'
  | 'radiogroup'
  | 'switch'
  | 'select'
  | 'combobox'
  | 'listbox'
  | 'taggroup'
  | 'slider'
  | 'textfield'
  | 'textarea'
  | 'passwordfield'
  | 'onetimecodefield'
  | 'numberfield'
  | 'searchfield'
  | 'datefield'
  | 'timefield'
  | 'datepicker'
  | 'daterangepicker'
  | 'calendar'
  | 'rangecalendar'
  | 'form'
  | 'tokenfield'
  | 'table'
  | 'gridlist'
  | 'gridlisttile'
  | 'tree'
  | 'breadcrumbs'
  | 'tabs'
  | 'disclosure'
  | 'separator'
  | 'inlineseparator'
  | 'dialog'
  | 'popover'
  | 'tooltip'
  | 'toastregion'
  | 'progressbar'
  | 'meter'
  | 'droptarget'
  | 'filetrigger'
  | 'colorpicker'
  | 'colorarea'
  | 'colorwheel'
  | 'colorslider'
  | 'colorfield'
  | 'colorswatch'
  | 'colorswatchpicker'
  | 'usecarouselstate'
  | 'usefiledrop'
  | 'usesidebar'
  | 'usedraganddrop';

/**
 * A component's page as data, which the site draws and `/components/<page>.md` writes for coding
 * agents, so the two say the same. Text is plain but for `code` in backticks and links written
 * `[words](address)`.
 */
export type ComponentDoc = Readonly<{
  /** The component, as the package exports it. */
  name: string;
  /** The page's name in its address: `/components/<slug>`. */
  slug: ComponentSlug;
  /**
   * The page of the whole component, on a page about one way to use it, such as a chart of one type.
   * This page then has only what is particular to it: some of the properties and types.
   */
  base?: ComponentSlug;
  /** What people call it, such as "Pie chart". */
  title: string;
  /** What it is, in a sentence or two. */
  summary: string;
  /** The gallery page its group is on. */
  group: GalleryHref;
  /** Where its source is, from the package's `src/`. */
  source: string;
  /** When it is the right choice, a sentence each. */
  uses: readonly string[];
  /** What to take in its place, by the need. */
  alternatives: readonly Readonly<{ need: string; use: string }>[];
  /** The examples, the simplest first; each is a module of the page's `examples/` folder. */
  examples: readonly ComponentExample[];
  /** What a person can do with it, by the way they do it. */
  interactions: readonly Readonly<{
    title: string;
    rows: readonly Readonly<{ input: string; result: string }>[];
  }>[];
  /** What it does for assistive technology, and what it asks of the app. */
  accessibility: readonly string[];
  /** Its properties; a spec holds them to the component's, each listed once. */
  properties: PropertyLayout;
  /** The components used inside it or with it, which its page describes too. */
  parts?: readonly Readonly<{
    name: string;
    summary: string;
    properties: PropertyLayout;
  }>[];
  /** The functions the package exports for use with it, which its page describes too. */
  functions?: readonly string[];
  /** What it takes from the React Aria component it wraps, with a link to that one's page. */
  inherited?: string;
  /**
   * The types a page with a `base` describes. Any other page describes all its properties use that
   * are named after the component, and these besides.
   */
  types?: readonly string[];
  /** The group of `Messages` with its own words, and code that replaces one. */
  words?: Readonly<{ group: string; example: string }>;
}>;

/** The order a component's properties are listed in. */
export type PropertyLayout = Readonly<{
  /** Those every use needs, listed first and always shown. */
  main: readonly string[];
  /** The rest by purpose, each group a row that opens; the ones used most start open. */
  groups: readonly Readonly<{
    title: string;
    names: readonly string[];
    isOpen?: boolean;
  }>[];
}>;

/** What a page lists from the package's source: its component's API, and its parts' properties. */
export type PageApi = ComponentApi &
  Readonly<{
    parts: readonly Readonly<{
      name: string;
      properties: ComponentApi['properties'];
    }>[];
    functions: readonly Readonly<{
      name: string;
      summary: string;
      signature: string;
    }>[];
  }>;

export type ComponentExample = Readonly<{
  title: string;
  text: string;
  /** Its module's name in the page's `examples/` folder. */
  file: string;
  /**
   * For an example that takes the whole window, such as an app's shell: the size in pixels of the
   * window of its own it runs in, at `/examples/<slug>/<file>`. As wide as the page without a width.
   */
  frame?: Readonly<{ height: number; width?: number }>;
}>;

/** What a component's page shows from source. */
export type ComponentSource = Readonly<{
  api: PageApi;
  /** The line that imports it. */
  importCode: Code;
  /** The examples' code, by their modules' names. */
  examples: Readonly<Record<string, Code>>;
  /** The code that replaces a message. */
  wordsCode: Code | undefined;
  /** The functions' signatures, by their names. */
  functions: Readonly<Record<string, Code>>;
  /** The types of its properties, by their text. */
  types: Readonly<Record<string, Code>>;
  /** Where each type is described: on the page, or on its `base`'s. */
  links: Readonly<Record<string, TypeHref>>;
}>;

/** The address of a type's description. */
export type TypeHref = `#${string}` | `/components/${ComponentSlug}#${string}`;
