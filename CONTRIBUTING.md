# Working on Patina

This repository holds `@skonkwerks/patina`, in `packages/patina`; the Storybook that shows its components, in `apps/storybook`; the showcase site, a sample app and a gallery built from it, in `apps/showcase`; and a Next.js app that looks for hydration errors, in `apps/nextjs`. The apps draw the package's own built-in themes. The [package's README](packages/patina/README.md) says how an app uses it. This guide covers working on it: the commands, releasing the package, publishing the showcase site, testing a component, trying a change in an app, how the source is laid out, the rule on dependencies, and the naming spec every component follows.

## Commands

A fresh clone needs Node 24 and pnpm. Install the dependencies, then the Chromium that the story tests run in:

```sh
pnpm install
pnpm --filter @skonkwerks/storybook exec playwright install chromium
```

Then every command below works:

```sh
pnpm storybook        # Storybook at http://localhost:6006
pnpm showcase         # the showcase site at http://localhost:5173
pnpm check            # check that the package's entry and exports map are current, then type-check every workspace and the root scripts
pnpm exports          # rewrite the package's entry (src/index.ts) and its exports map from its component folders
pnpm lint             # oxlint, the fast lint pass
pnpm lint:es          # ESLint, the full pass, including the dependency rule
pnpm lint:fix         # fix import order and braces in the React workspaces, then format
pnpm format           # Prettier, on the project's file types
pnpm format:check     # report files Prettier would change, without changing them
pnpm test             # unit specs, and every story in Chromium with the axe check, light and dark
pnpm build            # compile packages/patina into its dist/ (JavaScript and type definitions)
pnpm build:showcase   # build the showcase site into apps/showcase/dist, a static site
pnpm check:package    # pack packages/patina, check the tarball, and install it into a throwaway app
pnpm check:nextjs     # open every page of apps/nextjs in Chromium, and fail on a hydration error
```

`pnpm check`, `pnpm lint`, `pnpm lint:es`, `pnpm format:check`, `pnpm test`, `pnpm build:showcase` and `pnpm check:package` are the checks a change must pass. The maintainers run them together with `just ci-local`, which also checks that their shared guidelines are linked into the checkout (`just setup` links them), so it runs only where those guidelines are.

## Releasing

The package is published to npm as `@skonkwerks/patina`, and every release raises its version, following [semantic versioning](https://semver.org). Below 1.0, where semantic versioning lets anything change, it follows npm's caret ranges (`^0.1.0` takes 0.1.1 but not 0.2.0): a release that breaks an app's use of it raises the minor version (0.1 to 0.2), and one that adds or fixes raises the patch (0.1.0 to 0.1.1). [Changesets](https://changesets.dev) keeps the account.

- **A changeset with each change to the package.** A commit that changes what an app gets from the package (a component, a prop, a look, a token, a fix) adds a changeset: `pnpm changeset` asks how far it moves the version and for one line for the changelog, and writes a small file in `.changeset/`, which the commit includes. The line is public, in the repository and in the published package: it says what changed for an app, in the naming spec's words. A commit to the showcase, Storybook or the tooling alone needs none, and nothing makes a commit wait for a release.
- **A release, when the maintainers choose, published from `main` alone.** A changeset reaches `main` with the commit it belongs to; one on a branch that is never merged counts for nothing. `just version`, on a branch made from `main` with everything committed (`main` moves only by a commit), runs the full check, then turns the changesets waiting in `.changeset/` into the next version: it raises the version in `packages/patina/package.json`, writes the changelog's entries in `packages/patina/CHANGELOG.md`, and removes the changesets. That change is reviewed and committed like any other, and brought onto `main`. `just publish`, on `main` with everything committed and logged in to npm, runs the full check again, publishes the version (packing builds `dist/` first), tags the commit `@skonkwerks/patina@<version>`, and sends the tag to GitHub. If the tag cannot be sent, the package is published all the same, and the recipe says how to send it. npm shows a new version some minutes after it takes it.

## Publishing the showcase site

The showcase site is published as a Cloudflare Worker that serves the static build and runs no code of its own. `wrangler.json`, at the root, says what is published: the Worker's name, and the build in `apps/showcase/dist`. Each page is a file of its own in the build, and an address with none gets `404.html` with the status 404. Cloudflare's build connects to the repository and runs from its root, on every push to `main`: `pnpm build:showcase`, then `npx wrangler deploy`. The Worker's name in Cloudflare matches the one in `wrangler.json`, or the build fails. The site has one address, its own domain, attached to the Worker in Cloudflare's dashboard; a deploy leaves it alone, because `wrangler.json` names no routes. `wrangler.json` turns off the account's `workers.dev` address, which a deploy otherwise turns on, and the public link Cloudflare gives each version, which a new Worker otherwise starts with.

Every page is also HTML in the build, so a search engine, a link preview or a visitor without JavaScript can read it. After `vite build`, `apps/showcase/prerender.ts` renders each page in Node (`src/prerender.tsx`) and writes it to `dist/`, with its own title, description and canonical address, and writes `sitemap.xml` and `robots.txt`. In the browser the app then draws the page in the HTML's place. `src/lib/pagehead.ts` holds the titles and descriptions: a component's page takes its from the component's documentation, and a spec fails on a route that has none. A page that fails to render in Node fails the build, so code that runs while a component renders never assumes a browser; `window` and `document` belong in effects and event handlers. Parts that measure themselves, such as a chart's plot, are empty until the app runs. The dev server does none of this: to see it, run `pnpm build:showcase`, then `pnpm --filter @skonkwerks/showcase preview`.

The site also publishes a guide for coding agents: [`/llms.txt`](https://llmstxt.org), an index with the rules to follow, `/guide.md`, the package's README, `/themes.md`, a reference for each component at `/reference/<Name>.md`, and each gallery page in Markdown at its own address with `.md` added. `apps/showcase/agentguide.ts` makes them in the build from the README, the catalog, the gallery's own source and the package's types with their comments, so a new prop or example is in the guide too. A component's comment is its description there, and a spec fails on one that has none. An example's `title`, `description` and `hint` are plain strings, or the build stops.

## Viewing the components

Each component family keeps its stories next to it (`*.stories.tsx`). A few pieces are shown in the stories of the component they serve: `RowTile` in `GridListRow`'s, the side panel in `AppShell`'s, and drag and drop in `GridList`'s. `pnpm storybook` opens Storybook at http://localhost:6006, with a light and dark switch in the toolbar. The Accessibility panel shows each story's axe check.

The story tests also run every story as an app rendered on a server meets it (`apps/storybook/hydration/`): rendered to HTML in Node, then hydrated in Chromium in another time zone and language, where any difference fails the test. A module with a component, a hook or a context starts with `'use client'`, and no other does; `apps/showcase/src/lib/useclient.spec.ts` holds the package to it. Run these alone with `pnpm exec vitest run --project hydration` in `apps/storybook`.

`apps/nextjs` renders the showcase's examples in the Next.js App Router, a tab for each group of components and a page for each component. `pnpm --filter @skonkwerks/nextjs dev` serves it on port 5240. `pnpm check:nextjs` opens every page in Chromium, in development and as built, and fails on any error in the console. Run it before a release; it is not part of `just ci-local`. Stop the development server first, since both write in `apps/nextjs/.next`.

The showcase's gallery shows each component in a section of one of its pages, and the site's search finds it there: a new component gets an entry in `apps/showcase/src/lib/catalog.ts` (its name, the other names people know it by, its page and section), becomes a part of one, or takes a place in that file's `notInGallery` until it has an example of its own. The catalog's spec fails until it has one or the other.

## Testing a component

Every story is a test: `pnpm test` renders it in Chromium and runs its axe check. A component that does anything beyond React Aria's own (a reason that keeps a disabled control focusable, a pending state that refuses presses, a selection it never hands on as `'all'`, a focus it gives back, a state shown only after a read that succeeded) has a story whose `play` function checks it, as the person meets it: by role and name, through the keyboard and the pointer. A Tab simulated in a story moves the focus by the page's own order, not by a React Aria collection's, which keeps one Tab stop and moves inside itself by the arrows, so a story checks a collection's focus where React Aria puts it, not by counting Tabs. Each check can fail: a story that passes with the behavior broken checks nothing, so a story for a fix is run against the code before it, and a story for behavior that already works is run with that behavior broken on purpose (the line that does it taken out), then put back; and a story waits for what it checks (`waitFor`) rather than for time. A decision with no DOM, such as a page range or a reducer, is a unit spec beside its module (`*.spec.ts`).

The built-in themes are `packages/patina/themes/`, one file each, which the exports map offers and `themes/all.css` imports, both written from the folder by `pnpm exports`. `BUILT_IN_THEMES` (`composites/themepicker/themes.ts`) names each, by its id and the name the picker shows; the package README's "Themes" table describes each, by hand. The `Contract/Themes` stories check that `BUILT_IN_THEMES` names every theme the stylesheets define and no other, that each theme reaches the token contract's contrast and gives all its tokens in both modes, and that a part in another theme or mode draws as that theme does on its own, nested either way; a theme that fails them does not ship. Storybook and the showcase draw in Catppuccin, and the showcase's color-swatch button switches among them all; its `public/thememode.js`, which applies the remembered theme before the first paint, lists the ids too, which a showcase spec holds to `BUILT_IN_THEMES`.

## Trying a change in an app

To try a change in an app before it is published, pack the package and install the tarball that `pnpm pack` writes in `packages/patina` (packing builds it first):

```json
"@skonkwerks/patina": "file:../patina/packages/patina/skonkwerks-patina-0.1.0.tgz"
```

To try changes without packing each one, link the package instead (`"link:../patina/packages/patina"`) and run `pnpm build` in Patina after each change, since the app loads the build in `dist/`. A linked package resolves its own imports from Patina's `node_modules`, so the app could end up with two copies of React and React Aria, which breaks hooks and context. Tell Vite to use the app's copies:

```ts
// vite.config.ts
export default defineConfig({
  resolve: {
    dedupe: [
      'react',
      'react-dom',
      'react-aria-components',
      'react-aria',
      '@tabler/icons-react',
      'motion',
    ],
  },
});
```

## Layout

The package's source is sorted into tiers by what a component imports. The paths in this section and the next two are inside `packages/patina`.

```
src/
├─ internal/      helpers every tier uses (focus ring, disabled look, field looks, field header, the choice marks); never exported
├─ <family>/      core components: no React Aria component, no wrapper inside (spinner/, count/, avatar/, …)
├─ aria/          React Aria wrappers: a component whose root is a React Aria component
└─ composites/    components that combine several others into one arrangement
```

- **What belongs in Patina:** a component belongs in Patina only if it is generally useful across applications; one specific to a single application stays in that application.
- **`internal/` is never exported.** A family re-exports an internal type its props use, such as `StatusTone` (from `chip`, `gauge`, `meter`, `alert` and `segmentedbar`) and `DropFailureReason` (from `draganddrop` and `dropzone`). The one core family with no component, `focusring`, re-exports the shared focus ring (`focusRing`, `focusVisibleRing`) for an app's own control.
- **Sorting a component:** if its root is a React Aria component (directly or through a base in its family), it goes in `aria/`. If it holds no React Aria component and no wrapper, it's a core family at the root of `src/`. If it combines several components into one arrangement, it goes in `composites/`.
- **A tier never imports from one above it:** `internal/` imports only `internal/`; a core family adds the other core families; `aria/` adds `aria/`; `composites/` may import anything in the package. ESLint enforces it (`import-x/no-restricted-paths`, `import-x/no-cycle`).
- **A family is a folder:** `index.ts` (its public surface), `component.tsx` (the main component), one file per further component (`table/column.tsx`, `table/row.tsx`), and the family's stories. Core components and composites keep their styles in the family's `styles.ts`; a React Aria wrapper exports its `{component}Styles` from its own file, or from its family's `styles.ts` when several of the family's components share the look (`button/styles.ts` for `Button`, `IconButton` and `LinkButton`; `togglegroup/styles.ts` for `Toggle` and `IconToggle`).
- **A custom button look builds on `ButtonBase`** (`aria/button/base.tsx`), the button family's internal base: React Aria's press handling, a disabled reason that keeps the button focusable, an optional tooltip, and a pending spinner, with the look left to the caller's `styles` function. `IconButton` and the composites with a button of their own look (`Stepper`'s steps, `StateDetails`' control, `SplitButton`'s parts) use it, so a button's state rules hold everywhere and no wrapper is restyled through `className`. It is not exported.
- **One entry.** An app imports everything from `@skonkwerks/patina`, as it imports React Aria Components from `react-aria-components`, and never sees how the package is laid out: the `exports` map offers the entry, `patina.css`, `theme.css` and the themes alone, so a path into the package, a family's included, is refused. `pnpm exports` writes, from the folders, `src/index.ts`, which re-exports every family, and the map, whose entry points at its build in `dist/` (`index.d.ts` for the types, `index.js` for the code); `pnpm check` fails when either is out of date. A bundler keeps only what an app uses, since `sideEffects` names the stylesheets alone.
- **The build.** `pnpm build` compiles `src/` with `tsc` into `dist/`: one ES module, type definition and source map per file, without the stories, specs and story helpers. The package ships `dist/`, `patina.css`, `theme.css`, `themes/`, the package's README, its changelog and the license, never the source files (the source maps carry their text, for debugging). `pnpm check:package` packs the package, checks what the tarball holds, and installs it into a throwaway app to import the entry in Node, check that a path into the package is refused, and type-check the entry with `tsc` and `tsgo`.

## The hard rule: no outside dependencies

The package imports only:

- `react` and `react-aria-components` (peer dependencies)
- `react-aria` (peer dependency, at the version `react-aria-components` pins), for the hooks under a control that React Aria Components has no component for; a control React Aria Components has is always its component
- `react-dom` (peer dependency), for `createPortal` alone: the side panel renders a page's content into the shell's panel
- `@tabler/icons-react` (peer dependency), for the icons the components draw, under Tabler's own names (`IconCheck`, `IconX`)
- `motion` (peer dependency, imported from `motion/react`), for motion that is part of a component's behavior, such as `PanScroll`'s glide
- `tailwind-variants`
- `immer` (a dependency, not a peer: an internal detail), for the updates in Patina's reducers, such as the side panel's
- `d3-scale` and `d3-shape` (dependencies, not peers: an internal detail), for a chart's math alone: its scales and ticks, and the paths of its lines and areas. React draws the chart; d3 never touches the page, and no d3 type is part of Patina's public types
- `@internationalized/date` (a dependency, not a peer, at the version `react-aria-components` uses, so an app has one copy), for the dates `TimeRangePicker` reads and writes as ISO strings: it turns them into the values React Aria's calendar and fields take, and works out a relative range's start. The date components still only pass an app's values through
- the package's own files

Nothing else, including no other icon, animation or chart library. Two things enforce the rule:

1. **pnpm's strict resolution.** `package.json` lists only those dependencies, so any other import fails to resolve.
2. **ESLint.** A `no-restricted-imports` rule in the root `eslint.config.mjs` reports any other import in `src/`. Stories may also import Storybook's types.

What the wrappers need beyond that is drawn in, not imported:

- **Spinner:** `Spinner` and `PendingStatus` (`src/spinner/`) are plain SVG.
- **Error notices:** `Table` and `GridList` take `error` as a `ReactNode`, because a wrapper cannot import a composite. The app passes Patina's `LoadFailure`, with its Retry.

## Naming spec

Every component follows these rules. Familiar names come first: React Aria's own names, then the vocabulary of shadcn/ui and HeroUI. When a component breaks a rule, that's a bug.

### Color tokens

- A fill is `{name}`. Text on it is `{name}-foreground`, and quieter text on it is `{name}-foreground-muted`.
- **Layers:** `canvas`, `surface`, `overlay`, `input`. Each has `-foreground`, `-foreground-muted` (or `input-placeholder`) and `-border`. A layer's `-border` is a faint line that divides its rows, panels or a field's inner parts; `canvas-border` also draws the squares of the checkerboard behind a picture that leaves its frame showing (`checkerboard`, which `MediaStrip`'s `hasCheckerboard` uses), on `canvas`, so a theme's value for it serves both; `input-border` also draws the edge of a read-only field's box, in place of `control-border`, and need not reach 3:1, since a read-only field is identified by its visible label or its value (one named only by `aria-label` shows a value). `input` also has `-readonly`, the shaded fill of a read-only field's box (the `isReadOnly` of every field that can be read-only, which `fieldBoxStyles` in `src/internal/field.ts` lists), and `-readonly-foreground`, the value on it (the same as `input-foreground`, or quieter where the shade alone is too close to `input` to show, as in a dark mode), so a value that can be read and copied but not changed does not look like a place to type; `input-readonly-foreground` and `input-placeholder` reach 4.5:1 on `input-readonly`. `surface` and `overlay` also have `-hover`, the highlight of a hovered or focused row or item on that layer; `surface-hover` at half strength also draws a striped table's alternate rows (`Table`'s `isStriped`), which a hovered or selected row replaces with its own fill.
- **Actions:** `primary`, `neutral`, `destructive`. Each has `-foreground` and `-hover`; `destructive` also has `-tint`.
- **Statuses:** `info`, `success`, `warning`, `error`. Each has `-foreground` and `-tint`.
- **Controls:** `control-border`, the edge of a control: an editable field's box, a checkbox's or radio's mark, a switch's off track, a slider's rail, a color swatch, a color slider's track, a color area, a color wheel's track. It reaches 3:1 against every layer and hover fill it stands on (canvas, surface, surface-hover, overlay, overlay-hover, input), in every mode, as an interface component must.
- **Other:** `focus-ring`, the one keyboard focus ring, which reaches 3:1 against every layer and fill it stands on or is drawn over, in every mode (a focused option's ring is drawn over `overlay-hover`, or `surface-hover` in a list on the page, and a selected row's or tile's over `primary` at 10%, or 12% under the pointer, on `surface`); `scrim`.
- **Text takes the tokens of the layer it stands on.** A component that can stand on any layer either takes the color of where it stands (`Count`, at normal weight) or is given its layer by its caller. A few components stand on the page's background, the canvas, and only there, so they keep the `canvas` tokens: `Header` (a page's heading and a section's), `Hero`, `Breadcrumbs`, the `Tabs` list and its tabs, and `Disclosure`. Put one of them on a surface or an overlay and its text keeps the canvas colors.
- **`destructive` for actions, `error` for statuses.** `destructive` is an action that will destroy something: the Button `tone`, `MenuItem`'s `isDestructive`, and the `destructive*` tokens they draw. `error` is a status, something that already went wrong: the `StatusTone` of `Chip`, `Gauge`, `Meter`, `Alert` and `SegmentedBar` (and the subset `StateDetails` takes; `LoadFailure` draws an error `Alert`), a field's error text and invalid border, and the `error*` tokens they draw. Neither is ever called `danger`.
- **Disabled is one rule everywhere:** `opacity-50` and `cursor-not-allowed`, defined once as `DISABLED` in `src/internal/disabled.ts` and given as the `true` value of each component's `isDisabled` variant. It is applied to the control and its label, part by part, never to a container around faded parts (two fades would compound). Text that is not the label of a disabled control (a description, an error, a slider's value) keeps its contrast. One exception: a slider's label also keeps its contrast, because it names the thumb's input through `aria-labelledby` rather than `for`, so the automated contrast check cannot tell it belongs to a disabled control; the slider's rail and thumb show that it is disabled. There's no `-disabled` token.

`patina.css` lists the full contract.

### Look props

Every button-like component (`Button`, `IconButton`, `LinkButton`, `Toggle`, `IconToggle`) uses the same words:

| Prop      | Values                              | Meaning                                                                         |
| --------- | ----------------------------------- | ------------------------------------------------------------------------------- |
| `variant` | `solid`, `outline`, `ghost`, `link` | How it looks. Toggles use `outline` and `ghost`.                                |
| `tone`    | `neutral`, `primary`, `destructive` | What it means.                                                                  |
| `size`    | `sm`, `md`, `lg`                    | The one control scale: **28px, 32px (default), 36px**. Compact, for dashboards. |
| `radius`  | `md`, `full`                        | Rounded corners, or a pill (a circle on an `IconButton`).                       |

- **`StatusTone`** is the other `tone`: what a state means, on a component that shows one (`Chip`, `Gauge`, `Meter`, `Alert` and `SegmentedBar`'s parts; `StateDetails` and `Toast` take the subset that suits them). Its values are `neutral`, `info`, `success`, `warning` and `error` (a status, never `destructive`, which is an action). `neutral` draws the surface (a plain category), never the neutral button fill.
- **Text or icon is a choice of component, not a prop.** `Button` and `Toggle` hold a text label (optionally with an icon beside it). A control that shows only an icon is an `IconButton` or `IconToggle`: a square (or a circle with `radius='full'`) of the size's height, with `aria-label` required by its type. There is no `isIconOnly` switch.
- **Defaults:** `variant='outline'`, `tone='neutral'`, `size='md'`, `radius='md'`. `IconButton` defaults to `variant='ghost'`.
- **A round ghost button on a surface,** such as a close button: `<IconButton radius='full' aria-label='Close'>`.
- **Text fields, selects and other inputs** are 32px tall, the same as an `md` button.
- **Other components that take a `size`** use the same `sm | md | lg` words, for example `Spinner` and `InlineMetadata`. A width is never called `size`: Table's `Column` takes `width`.

### Props

- **Booleans** start with `is`, `has` or `allows`, as in React Aria: `isPending`, `isDisabled`, `isDismissable`, `hasTooltip`, `hasActionSpace`, `hasValueOutput`, `allowsWrapping`. Never a bare adjective (`small`, `ghost`) or a verb phrase (`holdsWork`).
- **Pending:** `isPending` plus `pendingText` everywhere. There's no `loadingText` and no string `pending`.
- **Text:**
  - Fields: `label`, `optionalText` (the app's words after the label for a field that may be left empty, such as "(optional)"; drawn only, inside the label), `info` (a control beside the label, outside it, such as an `InfoButton`; none on a field in a dialog, the modal drawer or a side-panel form, where the help panel it opens lies behind a modal or would replace the form), `description`, `errorMessage` and `placeholder`. Every field whose label stands above its control draws one header, from the top: the label row (the label, then `info`), the `description`, then the control, with the `errorMessage` under the control. A label too long for its row wraps, and `info` follows its last word, on whatever line it ends. While a `Select` or a `ComboBox` reads its choices (`isPending`), the spinner and `pendingText` stand at the end of the label row, so nothing moves when the reading starts or ends.
  - Containers (dialogs, sections, rows, empty states): `title` and `description`.
  - The app's words for what a component says about its state or its contents, such as that it is pending or optional, or how many match: `{what}Text` (`pendingText`, `optionalText`, `countText`, `emptyText`).
  - An accessible name with no visible text: `aria-label`.
  - Localized text for an inner control: `{control}Label` (`closeLabel`, `clearLabel`, `searchLabel`, `nextLabel`), and the reason it cannot be pressed: `{when}Reason` (`firstPageReason`).
  - Words that are the same in every app have an English default in `Messages`, replaced app-wide through `I18nProvider`, and per use through the component's own prop where it has one (`Pagination`'s labels and reasons, `CollectionPreferences`' name and title) or another `I18nProvider` around it. Words about the app's own data, such as an empty state's title, have none.
- **Slots (ReactNode props)** are named by meaning, and plural for groups: `actions`, `badges`, `media`, `endContent`, `headerContent`, `info` (the info control beside a field's label or a `Header`'s title), `errorText` (the outcome of the last write, directly above the action row: its failure, or that a request whose answer was lost is kept; in a `Form`, a `Confirmation` and an `AlertDialog`).
- **Errors in a collection:** `error`, a ReactNode the app renders.
- **Every public prop is documented:** a doc comment on each prop of an exported props type, saying what it does and, where they matter, its default and how it works with the other props, so an editor's hover explains it without the source. A prop inherited from React Aria is not restated, unless Patina narrows or renames it, and a union's marker of the other form (`prop?: undefined`, or `prop?: false` beside the form that takes it) needs none.

### Styles

- Every component's look is an exported `tv()` named `{component}Styles` (`buttonStyles`, `dialogStyles`, `tableCellStyles`), so an app can extend a look without forking the component.
- Multi-part components use `slots`.
- State variants use React Aria's render-state names (`isSelected`, `isHovered`, `isFocusVisible`, `isDisabled`).

### Components and files

- **Component names follow React Aria** where one exists (`Button`, `Dialog`, `GridList`, `Table`). Otherwise use the common name: `Spinner`, `ActionMenu`, `EmptyState`.
- **File names and import paths have no hyphens:** `textfield`, `iconbutton`, `draganddrop`; inside a family, `table/header.tsx`, `gridlist/loadmore.tsx`.
