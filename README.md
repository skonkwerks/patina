# Patina

Accessible React components built on [React Aria Components](https://react-spectrum.adobe.com/react-aria/) and styled with [Tailwind CSS](https://tailwindcss.com). React Aria gives every component its behavior: keyboard use, focus, screen reader support, and dates and numbers in the reader's language. Patina gives them one compact, consistent look, and your theme decides every color.

Patina covers the controls an application is made of (buttons, fields, pickers for dates and colors, menus, dialogs, tables, lists and trees) and the patterns built from them: an app shell with a collapsible sidebar and a side panel, tables with search, sorting, pages and preferences, a command palette, a media viewer, and file drop zones.

| Folder            | What it holds                                                                                                                         |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/patina` | The package, `@skonkwerks/patina`. Its [README](packages/patina/README.md) lists the components and says how to install and use them. |
| `apps/storybook`  | Storybook, which shows every component's states in light and dark. It is not published.                                               |
| `apps/showcase`   | The showcase site: a sample app built only from Patina, and a gallery of every component. It is not published to npm.                 |
| `packages/theme`  | The color theme Storybook and the showcase share. It is not published.                                                                |

[Working on Patina](CONTRIBUTING.md) gives the commands, how the source is laid out, and the naming spec every component follows.

## License

[MIT](LICENSE).
