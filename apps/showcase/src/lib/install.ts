/**
 * The commands that install Patina, as its README's "Install" gives them: the package with what it
 * takes from the app, React Aria at the version React Aria Components pins (so the app has one
 * copy), and the Tailwind plugin for React Aria's states. The spec holds them to the README's lines
 * and the pin to the package's own.
 */
export const INSTALL_COMMANDS = [
  'npm install @skonkwerks/patina react react-dom react-aria-components react-aria@3.54.0 @tabler/icons-react motion tailwindcss',
  'npm install --save-dev tailwindcss-react-aria-components',
] as const;

/**
 * The commands as one shell command, as the copy button gives them: joined by `&&`, so a paste waits
 * at the prompt for Enter, and the second runs only once the first has succeeded.
 */
export const INSTALL_COMMAND_LINE = INSTALL_COMMANDS.join(' && ');
