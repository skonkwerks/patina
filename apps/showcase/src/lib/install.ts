/**
 * The commands that install Patina, as its README's "Install" gives them: the package with what it
 * takes from the app, React Aria Components and React Aria at their latest (Adobe releases the two
 * as a pair, so the app has one copy of React Aria), Motion at the version Patina supports (some
 * package managers install the latest whatever a peer range says), and the Tailwind plugin for React Aria's
 * states. The spec holds them to the README's lines.
 */
export const INSTALL_COMMANDS = [
  'npm install @skonkwerks/patina react react-dom react-aria-components react-aria @tabler/icons-react motion@14 tailwindcss',
  'npm install --save-dev tailwindcss-react-aria-components',
] as const;

/**
 * The commands as one shell command, as the copy button gives them: joined by `&&`, so a paste waits
 * at the prompt for Enter, and the second runs only once the first has succeeded.
 */
export const INSTALL_COMMAND_LINE = INSTALL_COMMANDS.join(' && ');
