# React Patina

**React Aria, refined.** Beautifully crafted React components built on the power of [React Aria](https://react-spectrum.adobe.com/react-aria/) and styled with [Tailwind CSS](https://tailwindcss.com). Accessible by design, thoughtfully styled, and effortlessly yours.

From everyday controls to complete application layouts, Patina offers over 100 ready-to-use components and a growing collection of original creations. Beautiful out of the box, yours to customize, and backed by the full power of React Aria's primitives.

**See it live at [reactpatina.com](https://reactpatina.com/):** every component, and a sample app built only from Patina.

React Aria gives every component its behavior: keyboard use, focus, screen reader support, and dates and numbers in the reader's language. Patina gives them one compact, consistent look, and your theme decides every color.

```tsx
import { Button, TextField } from '@skonkwerks/patina';

export const NewProject = ({ onCreate }: { onCreate: () => void }) => (
  <>
    <TextField
      label='Project name'
      description='Shown at the top of every page.'
    />
    <Button variant='solid' tone='primary' onPress={onCreate}>
      Create project
    </Button>
  </>
);
```

## What it gives you

- **Accessible by construction.** Every interactive component is a React Aria component or is built from them, so keyboard use, focus management and screen reader support come with it. Every story in the component gallery is tested in a browser with the axe accessibility check, in the light theme and the dark.
- **Your colors.** The components draw only a small set of color tokens (`surface`, `primary`, `error` and their kin) that your theme defines once per mode. Light, dark, or a brand of your own is your choice, and the contrast each token must reach is written down.
- **One vocabulary.** Every button-like component takes the same `variant`, `tone`, `size` and `radius`, and the controls share one compact scale, made for dashboards and tools: a button is 28, 32 or 36 pixels tall, and a field matches the default 32.
- **The details handled.** A button that can't be pressed says why (`disabledReason`), a pending one shows a spinner (`isPending`), and every field with its label above it draws the same header: the label, an optional info control beside it, the description, and the error under the control.
- **For single-page apps and server rendering.** Patina works in apps rendered in the browser, such as those [built with Vite](https://reactpatina.com/vite), and supports SSR, including React Server Components in the Next.js App Router, and its components are tested in a [Next.js app](https://reactpatina.vercel.app/) for hydration errors. [Server rendering](#server-side-rendering-ssr) says what an app does.
- **Whole patterns, not only parts.** An app shell with a collapsible sidebar and a side panel, tables with search, sorting, pages and preferences, a command palette, a media viewer, and file drop zones.
- **Light to install.** One entry, which your bundler tree-shakes to what you use. Beyond the peer dependencies your app provides, Patina depends only on `tailwind-variants` (with `tailwind-merge`), Immer, `@internationalized/date` (which React Aria already installs), and, for the charts' math, `d3-scale` and `d3-shape`, which a page without a chart leaves out.
- **Looks you can extend.** Each component's look is exported as a `tailwind-variants` function (`buttonStyles`, `tableCellStyles`), so you can build on a look without forking the component.
- **Any language.** The words Patina provides are in English, and `I18nProvider` replaces them in any language, with the reading direction and the date and number formats of the locale.

## Components

- **Actions:** `Button`, `IconButton`, `LinkButton`, `Toggle`, `IconToggle`, `ToggleGroup`, `SplitButton`, `ActionMenu`, `Menu`, `Toolbar`, `Link`, `CopyButton` (copies text to the clipboard and shows the result), `FileTrigger`, `FilePicker`.
- **Text and numbers:** `TextField`, `TextArea`, `TextDropArea`, `PasswordField` (with a toggle that shows the password), `OneTimeCodeField` (a code from a text message or an authenticator app), `NumberField`, `SearchField`, `TokenField`, `CodeBlock` (with your syntax highlighter: `createShikiHighlight` connects Shiki), and `Keyboard` (a key or a shortcut in a text or a menu item).
- **Selectors:** `Checkbox`, `CheckboxGroup`, `RadioGroup`, `Switch`, `Select`, `ComboBox`, `MultiSelect`, `ListBox`, `TagGroup`, `Slider`, `StarRating`.
- **Dates and times:** `DateField`, `TimeField`, `DatePicker`, `DateRangePicker`, `Calendar`, `RangeCalendar`, and `TimeRangePicker` (the range a page's charts and queries cover: relative, such as the last 7 days, absolute between two times, or a choice of both; its value after Cloudscape's `DateRangePicker`, and `timeRangeBounds` to turn it into a chart's `xAxis` `min` and `max`).
- **Colors:** `ColorPicker`, `ColorArea`, `ColorWheel`, `ColorSlider`, `ColorField`, `ColorSwatch`, `ColorSwatchPicker`, `ColorLabelPicker`.
- **Forms:** `Form`, which lays out the fields, the outcome of the last write and the actions, and checks every field on submit, and `InfoButton`, the help control beside a field's label.
- **Collections:** `Table` (with `EditableCell`, whose value is edited in place), `GridList` (with `GridListRow` and `GridListTile`), `Tree`, `TextFilter`, `PropertyFilter` (filters such as `Status = Open`, built from suggestions and shown as chips), `Pagination`, `CollectionPreferences`, the `useCollection` hook that searches, filters, sorts and pages a table's rows, `PropertyList`, `RowTile` and `InlineMetadata` (values on one line, with an `InlineSeparator` between them: a pipe, dot, dash or slash, for a line of your own too).
- **Layout and navigation:** `AppShell`, `Sidebar`, the side panel (`useSidePanel`, `useSidePanelHold`, `useCloseSidePanelWhenGone`, and `SidePanel` with `SidePanelProvider` for an app with a shell of its own), `Page`, `Header`, `focusPageHeading`, `SelectionTray` (what a person has picked for one action, such as products to compare, in a bar under the page: `AppShell`'s `tray`), `Hero` (a page's opening section: a headline, a lead and the ways in over a decorative backdrop), `Card` (a bordered container with an optional title, image, actions and footer), `SplitPanes` with `SplitPane` (areas with dividers that resize them), `Breadcrumbs`, `NavigationTree`, `Tabs` (a tab can be an icon whose name is its tooltip, and can carry a sign at its end), `Disclosure`, `Separator`, `ThemeMode`, `ThemePicker` (with `themeInUse` and `BUILT_IN_THEMES`), `ThemeSwatch` (a strip of a theme's colors), `CommandPalette` and `ScrollArea` (a small area that scrolls under a thin scrollbar Patina draws; its `ref` is the element that scrolls, to focus a named area from code).
- **Overlays:** `Dialog`, `DialogModal`, `AlertDialog`, `Confirmation` (an alert dialog's content, inside a dialog of its own, or a question in place of other content inside a dialog that goes on), `Stepper`, `Popover`, `PreviewTrigger` (a popover that opens on hover, such as a link's preview) and `Tooltip`.
- **Status:** `Alert`, `ToastRegion` (with `showToast`), `Chip`, `Count`, `StateDetails`, `EmptyState`, `LoadStatus`, `LoadFailure`, `Spinner` (with `SpinnerProvider` for a spinner of your own), `PendingStatus`, `Skeleton` in a `SkeletonGroup` (the shape of content that is loading), `ProgressBar`, `Meter` and `Gauge`.
- **Dashboard:** `Stat` in a `StatGroup` (a label, a value and a description: independent figures in a `grid` that wraps, each stat as wide as its content, so a figure keeps its size and a stat that does not fit goes on to the next line; a `list`; or `plain`, for a lead figure), `Pipeline` (things moving through stages in order, each with its count, in a row once each stage has room), `SegmentedBar` (a whole's parts, with a legend that names each), `Board` with its `BoardItem`s and a `BoardPalette` (a dashboard a person arranges: charts, tables or figures that they move, resize, take off and add back, by drag, keyboard or presses alone, with a layout your app saves as JSON and reads back with `parseBoardLayout`; a chart with `isFullHeight` fills its item), `CartesianChart` (series over time, numbers or categories: lines, areas, columns, bands, scatters and bubbles, with error bars, thresholds and zones, areas and columns stacked, columns as horizontal bars, zoom by a drag or from the keyboard, a crosshair and tooltip from the pointer and the keyboard, a pinned tooltip, a legend of toggles, a table view and a row for filters such as a time range or the series shown; its interface after Cloudscape's), `HeatmapChart` (a value for each combination of two categories, such as weekday and hour, as a grid of colored cells), `PieChart` (a whole and its few parts as a pie, or a donut with a figure in its middle, each part named with its value and percentage in a legend that shows or hides it, with a tooltip that can be pinned and a table view; its interface after Cloudscape's too), `LaneChart` (a swimlane chart: a few levels on one time axis, a lane for each, drawn as steps, the amounts that moved from one lane to another, and a time a person chooses that the page can follow; with `CartesianChart`'s zoom, legend, tooltip and table), `TimelineChart` (a timeline chart, as a Gantt chart is: things that start and end, a row for each on one time axis, with how long each took, the steps within it and a target; its zoom, legend and tables are `CartesianChart`'s too) and `Sparkline` (a trend under a figure, its latest value marked).
- **People:** `Avatar`, a person's picture, initials or icon with a dot for presence (in a shape as well as a color), and `AvatarGroup`.
- **Media and files:** `MediaViewer`, `MediaViewerDialog`, `MediaStrip`, `Carousel`, `ZoomablePicture`, `ZoomablePictureGroup`, `ImageComparison` (two pictures on top of each other with a divider: before and after), `MaskPainter` and `MaskPainterDialog` (paint an area of a picture, and get it as an image), `ImageOverlay`, `IconMark`, `PanScroll`, `DropZone`, `DropTarget`, and the `useDragAndDrop` and `useFileDrop` hooks.

`TokenField` wraps React Aria's TokenField, which React Aria marks alpha. Until React Aria marks it stable, `TokenField` and the types it re-exports may change with any React Aria minor version that Patina's peer range allows.

## Install

Patina takes React and React DOM, React Aria Components and React Aria, Tailwind CSS, Tabler icons and Motion from your app, so the app has one copy of each: React 19.2.0, React Aria Components 1.23.0 with React Aria 3.54.0, Tailwind CSS 4.3.3, Tabler icons 3.52.0 and Motion 14.14.0, or a later version with the same major number. Install React Aria Components and React Aria at their latest, and update them together: Adobe releases the two as a pair, and an app with one ahead of the other loads two copies of React Aria. Install Patina with them, and the Tailwind plugin for React Aria's states:

```sh
npm install @skonkwerks/patina react react-dom react-aria-components react-aria @tabler/icons-react motion@14 tailwindcss
npm install --save-dev tailwindcss-react-aria-components
```

Your app builds with Tailwind CSS 4 already set up, through its Vite plugin or its PostCSS plugin. The site has each setup step by step, for [Vite and single-page apps](https://reactpatina.com/vite) and for [Next.js](https://reactpatina.com/ssr). The package ships ES modules with their type definitions, which work under TypeScript's `moduleResolution` `bundler` and `nodenext`.

## Set up

1. In your app's Tailwind entry CSS, add the plugin and Patina's stylesheet:

   ```css
   @import 'tailwindcss';
   @import '@skonkwerks/patina/patina.css';
   @plugin 'tailwindcss-react-aria-components';
   ```

   The stylesheet tells Tailwind to find the classes the components use. The plugin gives the variants for React Aria's states (`selected:`, `hover:` and `disabled:` on React Aria's `data-*` attributes).

2. Add the theme's base and a theme, after Patina's stylesheet and before `@plugin` (PostCSS ignores an `@import` that follows it), and name the theme on `<html>` (the `dark` class there gives its dark mode):

   ```css
   @import '@skonkwerks/patina/theme.css';
   @import '@skonkwerks/patina/themes/patina.css';
   ```

   ```html
   <html data-patina-theme="patina"></html>
   ```

   [Themes](#themes) lists the built-in themes and how to make your own.

3. Import every component from the package's one entry:

   ```tsx
   import {
     Button,
     GridList,
     GridListRow,
     TextField,
   } from '@skonkwerks/patina';
   ```

## With a coding agent

[reactpatina.com/llms.txt](https://reactpatina.com/llms.txt) tells a coding agent how to use Patina: the rules to follow, this guide, the themes and their color tokens, a reference with every component's props, and working code for every example on the site. For the components built on React Aria it links to React Aria's own pages for agents. Point your agent to it from your app's `AGENTS.md` (or `CLAUDE.md`, for Claude Code):

```md
Build the interface with `@skonkwerks/patina`. Read https://reactpatina.com/llms.txt before adding or changing a component.
```

## Themes

Every color a component draws is one of the tokens [`patina.css`](https://github.com/skonkwerks/patina/blob/main/packages/patina/patina.css) lists, each with what it is for and the contrast it must reach. `theme.css` maps them to `--patina-clr-*` variables, which take each mode's value from the theme's `--patina-light-*` and `--patina-dark-*`. Nine themes are built in, each in `@skonkwerks/patina/themes/`:

| Theme      | `data-patina-theme` | Its look                                             |
| ---------- | ------------------- | ---------------------------------------------------- |
| Catppuccin | `catppuccin`        | Catppuccin's Latte and Mocha, soft pastels           |
| Cobalt     | `cobalt`            | A vivid blue on cool slate, and on near-black        |
| Dracula    | `dracula`           | Purple on near-black, and on cream (Alucard)         |
| Flexoki    | `flexoki`           | Ink on warm paper and on warm black, teal accent     |
| Mono       | `mono`              | Black on white, and white on near-black, no accent   |
| Nord       | `nord`              | Nord's Snow Storm and Polar Night, cool and muted    |
| Patina     | `patina`            | Cool grays with a blue accent                        |
| Primer     | `primer`            | GitHub's Primer colors, crisp, with a blue accent    |
| Rosé Pine  | `rosepine`          | Rosé Pine's Dawn and Moon, warm, with an iris accent |

Each reaches the contract's contrast in both modes: every text 4.5:1 on its fill, and a control's edge and the focus ring 3:1 on every layer. A part of the page takes another theme by its own `data-patina-theme`, and the dark mode by the `dark` class, at any depth: the nearest of each decides.

**Letting people choose:** your app decides which themes it offers and which is the default, and holds the choice, as it holds the mode for `ThemeMode`; Patina stores nothing. `ThemePicker` is a color-swatch button whose menu lists the themes, and `themeInUse` gives the theme in use: the person's choice while the app offers it, and the default until they choose or once their choice is gone. Remember the choice where your app keeps its other preferences, and set the theme in use as `data-patina-theme` on `<html>`. Import the stylesheet of every theme offered, or `themes/all.css` for all nine.

```tsx
import { useLayoutEffect, useState } from 'react';
import { BUILT_IN_THEMES, ThemePicker, themeInUse } from '@skonkwerks/patina';

// Some built-in themes, one of the app's own, or only its own.
const THEMES = [
  ...BUILT_IN_THEMES.filter((theme) => theme.id !== 'primer'),
  { id: 'acme', name: 'Acme' },
];

const ColorTheme = () => {
  // readPreference and writePreference stand for your app's own storage, such as local storage
  // behind a guard for a private window.
  const [chosen, setChosen] = useState(() => readPreference('acme.theme'));
  const theme = themeInUse(THEMES, chosen, 'acme');
  useLayoutEffect(() => {
    document.documentElement.dataset.patinaTheme = theme;
  }, [theme]);
  return (
    <ThemePicker
      aria-label='Color theme'
      themes={THEMES}
      theme={theme}
      onThemeChange={(next) => {
        setChosen(next);
        writePreference('acme.theme', next);
      }}
    />
  );
};
```

`hasSwatches` shows each theme's colors after its name in the menu, `colorCount` of them. For a selector of your own, `ThemeSwatch` draws the same strip by itself: give it a `theme`, and it fills what holds it, from a menu item to a card on a settings page. The colors come from the theme's stylesheet, which names the ones that define it, in order, as `--patina-swatch-1` to `--patina-swatch-10`: `--patina-swatch-1: var(--patina-clr-primary)`, for example, which follows the mode. A theme of your own can name some, all or none; a place it leaves out takes a default, from the primary color, the canvas and its text, then the chart colors.

The theme takes effect once the app has rendered. To show a remembered theme from the first paint, set `data-patina-theme` from your storage in a small script file that the page's `<head>` loads: a file, not an inline script, so a Content Security Policy can forbid inline scripts.

**A theme of your own:** copy one of the theme files into your app, give the theme its own name in its selector (`[data-patina-theme='acme']`), and change the colors: each token's light value is its `--patina-light-*`, and its dark one its `--patina-dark-*`. Keep each text color at 4.5:1 on its fill and the edges at 3:1. The surface's text and muted text also stand on a selected row, which is `primary` at 10% on the surface, and at 12% under the pointer, so keep them at 4.5:1 there too, and each status color at 4.5:1 on 15% of its tint over the surface, which is a `Chip`. An app that would rather keep its own variable names can still define the `--color-*` tokens itself, in a Tailwind `@theme inline` block, in place of `theme.css`, and then gives the page its base look itself: the font, the canvas and its text, and the color scheme.

## The app shell

Render the shell once, above every page, and let each page render a `Page`. The shell fills the height it is given, so give it the window's: set `html`, `body` and your app's root element to `height: 100%`, and the shell's main area scrolls while the sidebar and the side panel stay in view.

```tsx
import { IconFolder } from '@tabler/icons-react';
import {
  AppShell,
  Sidebar,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  ThemeMode,
  ToastRegion,
} from '@skonkwerks/patina';

<AppShell
  sidebar={
    <Sidebar
      aria-label='Main'
      selectedRoute={pathname}
      isCollapsed={isCollapsed}
      onCollapsedChange={setIsCollapsed}
      collapseLabel='Collapse sidebar'
      expandLabel='Expand sidebar'
      header={<SidebarHeader brand={<Logo />} mark={<LogoMark />} />}
      footer={
        <ThemeMode
          aria-label='Light or dark'
          mode={mode}
          onModeChange={setMode}
          {...themeLabels}
        />
      }
    >
      <SidebarGroup id='workspace' title='Workspace'>
        <SidebarItem
          href='/projects'
          icon={<IconFolder aria-hidden />}
          label='Projects'
        />
      </SidebarGroup>
    </Sidebar>
  }
  panelCloseLabel='Close'
  notifications={
    <ToastRegion className='right-[calc(var(--side-panel-offset,0px)+1rem)]' />
  }
>
  <Outlet />
</AppShell>;
```

The sidebar holds the app's header, its groups of items, and a footer whose last control collapses it to a rail of icons. On the rail, an item's name becomes its tooltip, and a control that must change there reads `useSidebar()`. From the keyboard, the sidebar's items are one Tab stop: the arrow keys move between them, and Tab goes on to the footer. `ThemeMode` is one icon button that moves through system, light and dark, and shows the mode a press moves to; its description says the mode in use and the next one, in words you can replace through `I18nProvider`. Your app holds whether the sidebar is collapsed and which theme mode is in use, and remembers them if it wants to; Patina stores nothing.

A page shows its help, an item's details, or an edit form in the shell's side panel with `useSidePanel`, keeps it open while a write started from it is pending with `useSidePanelHold`, and closes it when what it shows is gone with `useCloseSidePanelWhenGone`. The panel is not modal, and it pushes the page aside rather than covering it. It is 24rem wide; set `--side-panel-width` to change that. A modal task uses `DialogModal`, centered or, with `placement='right'`, as the modal drawer at the right edge.

**On a phone:** an app that sets `hasPhoneLayout` on its `AppShell` takes the iPhone's shape below a tablet's width (48rem); without it, as an owner tool leaves it, a narrow window shows less of the same layout. The sidebar leaves the row for a tab bar along the bottom: each `SidebarItem` marked `isTab` is a tab, its icon over its short name (`tabLabel`, or its label), current on its page and every page below it, and each a Tab stop of its own, as a phone's bottom navigation is; the last tab, Menu, opens every place of the sidebar in a sheet, which closes when the page changes, so give the sidebar the page shown as `selectedRoute` (for a router that loads a page before showing it, the page it has resolved, such as TanStack Router's `resolvedLocation.pathname`). A dialog that navigates closes once the navigation has finished, not as it starts: a router that puts every scrolled element's position back once the new page renders (TanStack Router's `scrollRestoration`) would set a sheet closing meanwhile back up, and leave it stuck over the page. The menu waits by itself; a `CommandPalette` waits when its `onAction` returns the navigation's promise (in TanStack Router, `navigate()`'s), holding open with the pending spinner on the command; and a dialog of your own holds open while it awaits the navigation (`isDismissDisabled`), then closes. `topBar` is a bar over the page for the app's brand and controls, on a phone alone, and the page's `pageActions` stand in its first row from a tablet up. The Menu's words are `menuLabel` and `menuCloseLabel`, or `Messages`' `appShell`. Every dialog inside the shell opens as a sheet from the bottom edge on a phone, which a swipe down closes where the dialog is dismissable, and keeps the shape it opened in until it closes. The tablet's width is Patina's own `tablet:` variant, apart from your Tailwind breakpoints.

## A time range for charts and queries

`TimeRangePicker` chooses the range a page covers: relative to now (the last 7 days), absolute (between two dates and times), or a choice of both. Your app holds the value, and `timeRangeBounds` turns it into a start and an end.

```tsx
import { TimeRangePicker, timeRangeBounds } from '@skonkwerks/patina';
import type {
  RelativeTimeOption,
  TimeRange,
  TimeZone,
} from '@skonkwerks/patina';

const RANGES: RelativeTimeOption[] = [
  { type: 'relative', key: '24h', amount: 24, unit: 'hour' },
  { type: 'relative', key: '7d', amount: 7, unit: 'day' },
];

const Orders = () => {
  const [range, setRange] = useState<TimeRange | null>({
    type: 'relative',
    key: '7d',
    amount: 7,
    unit: 'day',
  });
  const [timeZone, setTimeZone] = useState<TimeZone>('local');
  const bounds =
    range === null ? undefined : timeRangeBounds(range, { timeZone });
  return (
    <>
      <TimeRangePicker
        label='Time range'
        relativeOptions={RANGES}
        value={range}
        onChange={setRange}
        timeZone={timeZone}
        onTimeZoneChange={setTimeZone}
      />
      <OrdersChart
        start={bounds?.start}
        end={bounds?.end}
        timeZone={timeZone}
      />
    </>
  );
};
```

- **The value is always in UTC.** Local time or UTC is only how a person types and reads an absolute range's times. Whichever they choose, `onChange` gives your app the same instants, written in UTC, so nothing you store or send to a server depends on the choice.
- **It is plain data,** so save it as JSON. A relative range has no times: opened tomorrow, the last 7 days are tomorrow's.
- **The kinds.** `ranges='relative'` or `ranges='absolute'` offers one kind; both are offered by default. A person can also give a relative range of their own, any number of any unit.
- **Local time or UTC.** The picker starts on the person's own clock and offers UTC. With a chart on the page, hold the choice, `'local'` or `'UTC'`, and give it to all three: the picker (`timeZone` with `onTimeZoneChange`), `timeRangeBounds`, and the chart's `xAxis.timeZone`, whose own default is UTC. A `timeZone` with no `onTimeZoneChange`, such as `America/New_York` for a shop's hours, is fixed.
- **Remembering the choice.** Patina stores nothing. To start the next visit on the clock a person chose, save it in `onTimeZoneChange` and read it back as the first `timeZone`:

```tsx
const [timeZone, setTimeZone] = useState<TimeZone>(() =>
  localStorage.getItem('timezone') === 'UTC' ? 'UTC' : 'local',
);
const changeTimeZone = (next: TimeZone) => {
  setTimeZone(next);
  localStorage.setItem('timezone', next);
};
```

- **Dates alone.** `isDateOnly` leaves the times out and writes calendar dates. The last day is included.
- **Limits.** `validate` returns the reason a range cannot be used, such as one that is too long, or nothing. It is checked on Apply.
- **With a chart.** Put the picker in a `CartesianChart`'s `filter={{ additionalFilters }}`, and give the bounds to its `xAxis` as `min` and `max`. For several charts, put one picker above them all.

## Pie and donut charts

`PieChart` is for a few parts that together make the whole, each thing counted in exactly one of them, such as how each order ended. For one share, use a `Gauge`; for parts in a slim row, a `SegmentedBar`; for a whole that changes over time, a stacked `CartesianChart`.

```tsx
<PieChart
  aria-label='How orders end'
  series={{
    type: 'donut',
    name: 'Orders',
    data: [
      { id: 'delivered', name: 'Delivered', y: 119 },
      { id: 'returned', name: 'Returned', y: 18 },
      { id: 'cancelled', name: 'Cancelled', y: 7 },
    ],
  }}
  innerAreaTitle='144'
  innerAreaDescription='orders ended'
  emptyState='No orders ended this week'
/>
```

- **Pie or donut.** `type: 'pie'` draws a whole circle, and `'donut'` a ring with room for a figure in the middle.
- **The figure in the middle is yours.** The chart does not change it when a person hides a part. To make it follow, hold `visibleSegments` and write the figure from the parts shown.
- **Percentages** are of the parts shown. A part too small to see is drawn at the least size that shows, and its true value stays in the legend, the tooltip and the table.
- **Colors.** Color every part, or none: the theme's palette is tuned for its own neighbors.
- **Links.** Put a link to the records behind a part in `tooltip.footer`. A press on the slice, or Enter, pins the tooltip so the link can be reached.
- **From Cloudscape.** `series`, the inner area, `segmentTitle`, `segmentDescription`, `visibleSegments` and the tooltip's functions keep their names. `onVisibleSegmentsChange` is given the ids themselves; a press on a legend item hides or shows that part alone; the states are `isPending`, `error`, `emptyState` and `noMatchState`; and there is no filter of segments built in.

## Heatmaps

`HeatmapChart` draws a value for each combination of two categories as a grid of colored cells, such as orders by weekday and hour. It shows where the high and the low values are; to compare a few series precisely, use a `CartesianChart`.

```tsx
<HeatmapChart
  aria-label='Orders by weekday and hour'
  series={{
    name: 'Orders',
    data: [
      { x: '09:00', y: 'Monday', value: 12 },
      { x: '10:00', y: 'Monday', value: 31 },
      { x: '09:00', y: 'Tuesday', value: 0 },
      { x: '10:00', y: 'Tuesday', value: null },
    ],
  }}
  emptyState='No orders this week'
/>
```

- **Colors.** One color, stronger for higher values; two around `colorScale.midpoint`, such as zero for a change; or a fixed number of steps with `colorScale.thresholds`. `colorScale.colors` takes a list of your own, one for each step or blended.
- **Comparing charts.** Give each the same `colorScale.min` and `max`, or the same color means another number in each.
- **Missing data** is not zero: a cell that is `null` or left out is an outline with a stroke across.
- **Order.** Rows and columns are in the order of the data, or of each axis' `categories`.
- **Pressing a cell** pins its tooltip, or calls `onCellPress`.

## Swimlane charts

`LaneChart` is a swimlane chart: a few levels on one time axis, such as the number of bikes at each depot, with a lane for each, its height the level, and an arrow for each amount that moved from one lane to another. A value holds until the next one, so it is drawn as steps. For values that slope from one to the next, or many series compared in one plot, use a `CartesianChart`.

```tsx
const X_AXIS = { type: 'datetime' } as const;
const Y_AXIS = { title: 'Bikes', max: 18 };
const SERIES: LaneChartSeries[] = [
  { type: 'lane', id: 'harbor', name: 'Harbor', data: harbor },
  { type: 'lane', id: 'station', name: 'Station', data: station },
  {
    type: 'flow',
    name: 'Bikes moved',
    data: [{ x: noon, from: 'harbor', to: 'station', amount: 3 }],
  },
];

<LaneChart
  aria-label='Bikes at each depot'
  xAxis={X_AXIS}
  yAxis={Y_AXIS}
  now={now}
  cursor={time}
  onCursorChange={setTime}
  series={SERIES}
  emptyState='No bikes yet'
/>;
```

- **Give each lane every value it had,** as `{ x, y }` from when it began. The chart does not work out a lane's value from the flows, nor check that they agree. `null` is unknown from then on.
- **The cursor is the time a person chose.** Pointing only looks. A press, an arrow key or a row of the table chooses the nearest time something changed, and each lane's name shows its value then. Give `defaultCursor` to start with one, such as the latest change, or hold `cursor` yourself to show that time's details beside the chart. A second press where the cursor stands, or Enter, pins the tooltip.
- **One scale.** Every lane is drawn on one scale, so heights can be compared. `yAxis.max` is the value that fills a lane, such as the total there is, and is written with each value ("3 of 18"). It can change over time. A lane can have a `max` of its own.
- **Stretches and moments.** An `interval` series marks stretches of time, such as a reservation, and a `marker` series moments. With a `lane` they stand on it; without one, across every lane.
- **Many changes.** Keep `series` and the axes the same objects from one render to the next, outside the component or in `useMemo`, and hold `now` in state. The lanes are then not drawn again each time the cursor moves.
- **Now.** Give `now` when the data is live: the last values and what is still open are drawn up to it, and nothing after it.
- **The rest is `CartesianChart`'s:** `isZoomable`, the legend, `filter`, `tooltip`, the table, `isFullHeight` in a `BoardItem`, and the states.

## Timeline charts

`TimelineChart` is a timeline chart, as a Gantt chart is: things that start and end, a row for each on one time axis: the runs of a job, deliveries, the steps of a release. A row's bar shows when it ran, its end says how long it took, and one still open runs to `now`. For values over time use a `CartesianChart`, and for a few levels in lanes, a `LaneChart`.

```tsx
const SERIES: TimelineChartSeries[] = [
  {
    type: 'span',
    id: 'import',
    name: 'Import orders',
    data: [
      {
        id: 'run-101',
        name: 'Import orders',
        description: '#101',
        start: Date.UTC(2026, 11, 1, 9, 2),
        end: Date.UTC(2026, 11, 1, 9, 10),
        ticks: [{ at: Date.UTC(2026, 11, 1, 9, 4), name: 'Downloaded' }],
      },
    ],
  },
  { type: 'event', name: 'Releases', data: releases },
];
const TARGET = { after: 10 * 60_000 };

<TimelineChart
  aria-label='Runs today'
  series={SERIES}
  eventsTitle='Releases'
  now={now}
  target={TARGET}
  selectionMode='single'
  rowsLabel='Runs'
  selectedKeys={selected}
  onSelectionChange={(keys) => setSelected([...keys])}
  emptyState='No runs today'
/>;
```

- **Rows.** Each item of a `span` series is a row, with an `id` of its own among all the chart's rows. `end: null` is still open. Rows stand in the order given; `rowOrder='start'` puts every row in the order it started. `ticks` mark steps within a row, and `status` how it ended, such as "Failed".
- **Moments.** An `event` series' items, and an `x-threshold`'s line, stand on one row over the others, which `eventsTitle` names.
- **Now.** Hold `now` in state and give a new one as often as the page should move on; the chart does not advance it. Without it, open rows run to the time the chart first showed.
- **A press pins or selects.** By default a press on a row pins its tooltip. With `selectionMode='single'` it selects the row, for a page that shows the row's details beside the chart; put the row's links and actions there. The names are then a list the keyboard moves through, which `rowsLabel` names.
- **A target.** `target.after` marks how long a row should take at most, and a row that took longer says so. A row can have a `target` of its own, or `null` for none.
- **The range.** `xAxis.min` and `max` show a part of the time, and only the rows in it are drawn. When the reader chooses that range ("Last hour"), give its name as `rangeKey`, so choosing another ends a zoom into the last.
- **Many rows.** Give `maxChartHeight`, or `isFullHeight` in a `BoardItem`: the rows then scroll under the axis. Keep `series`, `xAxis`, `target` and `tooltip` the same objects from one render to the next, outside the component or in `useMemo`. The rows are then not drawn again each time the pointer moves.
- **The rest is `CartesianChart`'s:** `isZoomable`, the legend, `filter`, the table, `isFullHeight`, and the states.

## A dashboard people arrange

`Board` lets a person move, resize, remove and add the charts, tables and figures of a dashboard. Your app holds two things: the items there are, and the layout, which says which of them are on the board and where.

```tsx
import {
  Board,
  BoardItem,
  BoardPalette,
  parseBoardLayout,
} from '@skonkwerks/patina';
import type { BoardEntry, BoardLayout } from '@skonkwerks/patina';

const ITEMS: BoardEntry[] = [
  { id: 'revenue', title: 'Revenue', columnSpan: 4, rowSpan: 3, minRowSpan: 2 },
  { id: 'returns', title: 'Returns' },
];

const FIRST_LAYOUT: BoardLayout = [
  { id: 'revenue', column: 0, row: 0, columnSpan: 4, rowSpan: 3 },
];

const Dashboard = () => {
  const [layout, setLayout] = useState(() =>
    parseBoardLayout(localStorage.getItem('dashboard'), FIRST_LAYOUT),
  );
  const board = {
    items: ITEMS,
    layout,
    onLayoutChange: (next: BoardLayout) => {
      setLayout(next);
      localStorage.setItem('dashboard', JSON.stringify(next));
    },
  };
  return (
    <>
      <BoardPalette {...board} aria-label='Items to add' />
      <Board {...board} aria-label='Sales dashboard'>
        {(item) => (
          <BoardItem>
            {item.id === 'revenue' ? <RevenueChart /> : <Returns />}
          </BoardItem>
        )}
      </Board>
    </>
  );
};
```

- **Saving.** The layout is plain data. `onLayoutChange` is called once a change is finished, not at each step of a drag, so save it there, in the browser or on your server. `parseBoardLayout` takes what you saved, as text or already parsed, and gives your first layout when there is none or it cannot be read. An item your app no longer has is left out.
- **Widths.** The board has six columns: two are a third of the width, three are half. Set `columns` for another number, and settle on it early, since a saved layout counts in columns. Under 720 pixels the board has half as many, and under 440 one; each keeps an arrangement of its own, so a person who rearranges it on a phone finds the desktop as they left it.
- **Charts.** Give a `CartesianChart`, a `PieChart`, a `HeatmapChart` or a `LaneChart` `isFullHeight`, and it fills its item and follows its size. Its controls, the choice of Chart or Table and the zoom's, stand under it beside the legend. `hasChartMenu` on the `BoardItem` folds them into one menu in the title bar instead, and the drawing takes their room.
- **The title bar.** `info` stands right beside the title, such as an `InfoButton` that opens what the chart measures; `badges` come after it, such as a `Chip` that says the numbers are sample data; `actions` are at the end.
- **The items not on the board** wait in `BoardPalette`. Place it where you like: beside the board, in a side panel, or in a `Popover` with `isNonModal`, which leaves the board free to be dropped on. Without one, `allowsRemoving={false}` on each `BoardItem` keeps a person from removing what they could not bring back. `addToBoard` and `removeFromBoard` are for controls of your own.
- **To show and not change it,** give the board `isReadOnly`.

## A tray of what a person has picked

`SelectionTray` holds what a person has picked for one action on all of it, such as products to compare, files to send or photos to print. It stands under every page in the shell's `tray`, and takes its room from the page, so it covers nothing. Your app holds what is picked, above the shell, so it stays as the person moves between pages.

```tsx
const MAX = 4;

const App = () => {
  const [picked, setPicked] = useState<Product[]>([]);
  return (
    <AppShell
      sidebar={<MainSidebar />}
      panelCloseLabel='Close'
      tray={
        <SelectionTray
          title='Compare'
          maxCount={MAX}
          items={picked.map(({ id, name, photo }) => ({
            id,
            name,
            picture: (
              <img alt='' src={photo} className='size-full object-cover' />
            ),
          }))}
          action={
            <Button
              size='sm'
              variant='solid'
              tone='primary'
              disabledReason={
                picked.length < 2 ? 'Pick two products or more.' : undefined
              }
              onPress={openComparison}
            >
              {`Compare (${picked.length})`}
            </Button>
          }
          onRemove={(id) =>
            setPicked((all) => all.filter((product) => product.id !== id))
          }
          onClose={() => setPicked([])}
        />
      }
    >
      <Outlet />
    </AppShell>
  );
};
```

- **Always render it.** It shows while it has items, and says each one that comes or goes to a screen reader, the first included.
- **Closing clears.** Its close control calls `onClose`, and your app clears what was picked, which takes the tray away. To ask first, keep the items until the answer. Folding it is apart: it leaves the title row with the action, and `isExpanded` with `onExpandedChange` lets your app remember it.
- **When it is full,** say so on the control that picks: an `IconToggle` or a `Button` takes a `disabledReason`.
- **In a dialog,** render another at its bottom from the same state, with `layer='overlay'`, and leave the page's in place.
- **Notifications** in a `ToastRegion` stand above it by themselves. For something of your own at the window's bottom, the shell sets `--tray-offset` on the document's root element.
- **Its words** are `Messages`' `selectionTray`.

## Pictures side by side

`ZoomablePictureGroup` puts `ZoomablePicture`s that share a view under one set of zoom controls, so they pan and zoom as one, each at the same scale of its own pixels.

```tsx
const [view, setView] = useState<ZoomablePictureView | null>(null);

<ZoomablePictureGroup className='grid h-[65vh] grid-cols-2 gap-2'>
  {photos.map((photo) => (
    <ZoomablePicture
      key={photo.id}
      src={photo.src}
      alt={photo.name}
      width={photo.width}
      height={photo.height}
      view={view}
      viewKey={photo.id}
      onViewChange={setView}
    />
  ))}
</ZoomablePictureGroup>;
```

- **Give every picture the same `view` and the same `onViewChange`.** That is what makes one set of controls of them: with a function written in place for each picture, each keeps its own. The group's `className` lays them out and gives them their height.
- **To line one up with the others,** a person zooms in and drags it with Shift held, or presses Shift and an arrow key. That needs a `viewKey`. The view then holds how far it was moved (`offsets`), every later pan and zoom keeps it, and Fit puts them all back in line. For a touch screen, give a toggle of your own that sets `isMovedAlone` on that picture.
- **A control of your own in the bar,** such as a toggle that shows what was found in the pictures, goes in `actions`, the same on every picture; a pipe sets it apart from the zoom controls.
- **In a `Carousel` or a `MediaViewer`** the frame does the same for the pictures of a slide, so they need no group.

## Looks

Every button-like component (`Button`, `IconButton`, `LinkButton`, `Toggle`, `IconToggle`) takes the same look props: `variant` (`solid`, `outline`, `ghost`, `link`), `tone` (`neutral`, `primary`, `destructive`), `size` (`sm`, `md`, `lg`) and `radius` (`md`, `full`). A component that shows a state takes a status `tone` instead: `neutral`, `info`, `success`, `warning` or `error`. A control that shows only an icon is an `IconButton` or an `IconToggle`, whose type requires an `aria-label`. A control of your own that Patina does not have draws the shared keyboard focus ring by extending `focusRing` (or `focusVisibleRing`, for an element with no React Aria state that says when the keyboard focuses it). A look extended with `tailwind-variants` (`tv({ extend: buttonStyles, ... })`) takes a class that changes one of the look's own in `compoundVariants`: a variant of your own comes before the look's, whose class then wins and drops yours. The [naming spec](https://github.com/skonkwerks/patina/blob/main/CONTRIBUTING.md#naming-spec) gives the rules every name follows, the color tokens, and the look props with their defaults.

## Other languages

An app in a language other than English renders `I18nProvider` once, at its root. Its `locale` goes to React Aria's own provider (React Aria's words, its dates and numbers, and the reading direction), and its `messages` replace the English words Patina shows when your app gives none, such as a pagination's "Next page". For one use, a component's own prop wins where it has one, and otherwise another `I18nProvider` around that component gives the words that differ. An app in English needs no provider.

```tsx
import { I18nProvider } from '@skonkwerks/patina';

<I18nProvider
  locale='de-DE'
  messages={{
    pagination: {
      previousLabel: 'Vorherige Seite',
      nextLabel: 'Nächste Seite',
      pageLabel: (page) => `Seite ${page}`,
      firstPageReason: 'Dies ist die erste Seite',
      lastPageReason: 'Dies ist die letzte Seite',
    },
  }}
>
  <App />
</I18nProvider>;
```

A word that depends on a number is a function of it, so your app words it as its language needs. `Messages` types a whole set of your app's words.

## Dates

The date components (`DateField`, `TimeField`, `Calendar`, `RangeCalendar`, `DatePicker`, `DateRangePicker`) take and give `@internationalized/date` values, which they only pass through. An app that passes them a value builds it with `@internationalized/date` (`parseDate`, `today`) and installs that package itself, as React Aria's documentation says. `TimeRangePicker` is the exception: its value is plain data, a relative range (`{ type: 'relative', amount: 7, unit: 'day' }`) or an absolute one with ISO strings (`{ type: 'absolute', startDate, endDate }`), and Patina's own `@internationalized/date` reads and writes it.

## Server-side rendering (SSR)

Patina renders on a server and hydrates in the browser, in the Next.js App Router and in any other framework that renders React to HTML. [The SSR guide](https://reactpatina.com/ssr) on the site sets up a Next.js app step by step. Each component is a client component (`'use client'`), so a server component can import and render it without a file of its own:

```tsx
// app/orders/page.tsx, a server component
import { Alert, LinkButton } from '@skonkwerks/patina';

export default function OrdersPage() {
  return (
    <>
      <Alert tone='warning' title='Two orders are late' />
      <LinkButton href='/orders/late'>Review</LinkButton>
    </>
  );
}
```

- **Functions as props.** React does not pass a function from a server component to a client component, so a component that takes an event handler, a formatter or a render function belongs in a file marked `'use client'`.
- **Items of a collection.** Write the items of a collection (the rows and cells of a `Table`, the items of a `ListBox`, a `Menu` or a `Select`, the tabs of `Tabs`) in a file marked `'use client'`, and render that component from the server component with the data as props. React sends a large page from a server component in several pieces, and React Aria omits from the HTML the items that are in a later one, which causes a hydration error. Whether it happens depends on the size of the page, so a small page can work until it grows.
- **Calling from the server.** `parseBoardLayout`, `addToBoard`, `removeFromBoard`, `timeRangeBounds`, `themeInUse`, `BUILT_IN_THEMES` and `buttonStyles` work in a server component. Hooks, `showToast` and most other style functions belong to the browser, so call them from a file marked `'use client'`.
- **Language.** The server renders in `en-US` unless an `I18nProvider` gives the `locale`. Give it the request's language to avoid a change of language after hydration.
- **Time zone.** The server does not know the visitor's time zone. `TimeRangePicker` shows local times in UTC until the page is hydrated. `Calendar` and `RangeCalendar` mark the server's today, then the browser's; when the two differ, React logs a hydration warning in development.
- **The current time.** `timeRangeBounds` of a relative range ends now, which is later in the browser than on the server. Use its result for a query or a chart's axis, not for text in the first render.
- **Values stored in the browser.** The server has no `localStorage`, and a first render that reads it in the browser differs from the server's HTML. Read it with `useSyncExternalStore`, whose third argument is the value on the server:

```tsx
const [changed, setChanged] = useState<BoardLayout | null>(null);
const stored = useSyncExternalStore(
  () => () => {},
  () => localStorage.getItem('dashboard'),
  () => null,
);
const layout = changed ?? parseBoardLayout(stored, FIRST_LAYOUT);
```

- **Charts.** See [`initialWidth`](#a-chart-in-the-servers-html) below.

### A chart in the server's HTML

`initialWidth` is for server rendering only. An app rendered in the browser alone does not need it.

A chart is drawn to the width of its container, which the browser measures. A server has no screen to measure, so by default the plot is empty in the server's HTML: its height is kept and its legend is there, and the plot is drawn once the page is hydrated. To have the plot in the HTML, for a chart at the top of a public page or for a reader without JavaScript, give `CartesianChart`, `PieChart`, `HeatmapChart`, `LaneChart` or `TimelineChart` the width to draw at:

```tsx
<PieChart
  aria-label='Orders by channel'
  initialWidth={640}
  series={orders}
  emptyState='No orders this week'
/>
```

- **It is an estimate.** Use the width the chart most often has. When the container has another width, the chart is drawn again at that width once the browser measures it; its height does not change.
- **Time zone.** A `datetime` axis with `timeZone: 'local'` is drawn in the browser only, since the server does not know the visitor's time zone. An axis in UTC, the default, is drawn on both.
- **The current time.** `TimelineChart` is drawn on the server only when `now` is set, so that the server and the browser draw the same moment.
- **Pie labels.** The labels beside the slices are placed once the browser measures them. The legend names every segment in the HTML.

## A strict Content Security Policy

At run time React Aria adds style elements of its own to the page, which a policy that allows only the app's own stylesheets (`style-src 'self'`) refuses:

- **Once, when the first pressable control renders:** a rule that turns off double-tap zoom on pressable controls, so a tap on a touch screen acts at once.
- **On iOS, while a modal or a modal popover is open** (a dialog, a select's list, a menu, a date picker's calendar): a rule that keeps a scroll inside it from scrolling the page behind it.

The browser refuses each and logs it. With a mouse nothing is lost; on a touch screen a tap may act late, and on iOS the page may scroll behind a modal or a popover. A development server that sends no policy shows none of this, so it first shows in the built app.

Under a strict policy, give React Aria a nonce: a new random value in each response, named in `style-src` (`style-src 'self' 'nonce-<value>'`) and carried by a meta element React Aria reads, `<meta property="csp-nonce" nonce="<value>">`. React Aria reads the element's `nonce` (or its `content`) and puts it on every style element it adds.

Patina's own animations (the carousel's turn and the pan's glide, with Motion) add no style element. They, React Aria and React set styles on the elements themselves through the DOM, which a policy does not refuse. A page rendered on the server writes those as `style` attributes, which such a policy does refuse unless it allows them alone (`style-src-attr 'unsafe-inline'`); `'unsafe-inline'` in `style-src` beside a nonce is ignored.

## Seeing the components

Every component is on [reactpatina.com](https://reactpatina.com/), in a gallery and in a sample app built only from Patina. Every component also appears in the repository's Storybook, which shows its states in light and dark and runs the accessibility check on each story. [Working on Patina](https://github.com/skonkwerks/patina/blob/main/CONTRIBUTING.md) says how to run it.

## License

[MIT](https://github.com/skonkwerks/patina/blob/main/LICENSE).
