import { composeStories } from '@storybook/react-vite';
import type { ComponentType } from 'react';

/** Every component's stories, by their file's path from the package's `src/`. */
export const storyFiles = Object.fromEntries(
  Object.entries(
    import.meta.glob<Parameters<typeof composeStories>[0]>(
      '../../../packages/patina/src/**/*.stories.tsx',
    ),
  ).map(([path, load]) => [
    path.replace(/^.*\/packages\/patina\/src\//, ''),
    load,
  ]),
);

/** What a story is given beside its own arguments. */
export type StoryArguments = Readonly<{
  initialWidth?: number;
  defaultValue?: null;
}>;
export type StoryComponent = ComponentType<StoryArguments>;

const isStory = (value: unknown): value is StoryComponent =>
  typeof value === 'function';

/** A file's stories, by their names, each a component with its arguments and decorators. */
export const storiesOf = async (
  file: string,
): Promise<ReadonlyMap<string, StoryComponent>> => {
  const load = storyFiles[file];
  if (load === undefined) {
    throw new Error(`There is no story file ${file}`);
  }
  const composed: Readonly<Record<string, unknown>> = composeStories(
    await load(),
  );
  return new Map(
    Object.entries(composed).flatMap(([name, Story]) =>
      isStory(Story) ? [[name, Story] as const] : [],
    ),
  );
};
