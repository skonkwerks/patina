# React Patina

**React Aria, refined.** Beautifully crafted React components built on the power of [React Aria](https://react-spectrum.adobe.com/react-aria/) and styled with [Tailwind CSS](https://tailwindcss.com). Accessible by design, thoughtfully styled, and effortlessly yours.

From everyday controls to complete application layouts, Patina offers over 100 ready-to-use components and a growing collection of original creations. Beautiful out of the box, yours to customize, and backed by the full power of React Aria's primitives.

**For single-page apps and server rendering.** Patina works in apps rendered in the browser, such as those [built with Vite](https://reactpatina.com/vite), and [supports SSR](https://reactpatina.com/ssr), including React Server Components in the Next.js App Router. Its components are tested in a [Next.js app](apps/nextjs) for hydration errors, which is [live on Vercel](https://reactpatina.vercel.app/).

**See it live at [reactpatina.com](https://reactpatina.com/):** every component, and a sample app built only from Patina.

React Aria gives every component its behavior: keyboard use, focus, screen reader support, and dates and numbers in the reader's language. Patina gives them one compact, consistent look, and your theme decides every color.

Patina covers the controls an application is made of (buttons, fields, pickers for dates and colors, menus, dialogs, tables, lists and trees) and the patterns built from them: an app shell with a collapsible sidebar and a side panel, tables with search, sorting, pages and preferences, a command palette, a media viewer, and file drop zones.

| Folder            | What it holds                                                                                                                                                      |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `packages/patina` | The package, `@skonkwerks/patina`. Its [README](packages/patina/README.md) lists the components and says how to install and use them.                              |
| `apps/nextjs`     | A Next.js app that renders every component's examples on a server, to find hydration errors.                                                                       |
| `apps/storybook`  | Storybook, which shows every component's states in light and dark. It is not published.                                                                            |
| `apps/showcase`   | The showcase site, [reactpatina.com](https://reactpatina.com/): a sample app built only from Patina, and a gallery of every component. It is not published to npm. |

**Building with a coding agent?** Point it to [reactpatina.com/llms.txt](https://reactpatina.com/llms.txt), Patina's guide for agents. The package's README has [the line to add](packages/patina/README.md#with-a-coding-agent) to your app's `AGENTS.md`.

[Working on Patina](CONTRIBUTING.md) gives the commands, how the source is laid out, and the naming spec every component follows.

## License

[MIT](LICENSE).
