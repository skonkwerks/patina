import { renderToString } from 'react-dom/server';

import { storiesOf, type StoryArguments } from './stories.js';

/** A file's stories as HTML, by their names, as a server renders them. */
export const renderStories = async (
  file: string,
  args: StoryArguments = {},
): Promise<Readonly<Record<string, string>>> =>
  Object.fromEntries(
    [...(await storiesOf(file))].map(([name, Story]) => [
      name,
      renderToString(<Story {...args} />),
    ]),
  );
