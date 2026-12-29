import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { INSTALL_COMMAND_LINE, INSTALL_COMMANDS } from './install.js';

const read = (path: string) =>
  readFileSync(new URL(path, import.meta.url), 'utf8');

/** The commands in the shell block of the package README's "Install" section. */
const readmeCommands = () => {
  const readme = read('../../../../packages/patina/README.md');
  const section = readme.split('\n## Install\n')[1]?.split('\n## ')[0] ?? '';
  const block = /```sh\n([\s\S]*?)\n```/.exec(section)?.[1] ?? '';
  return block.split('\n');
};

/** A manifest's `field` (`dependencies`, `devDependencies`), as a map of package to version. */
const versionsIn = (path: string, field: string) => {
  const manifest: unknown = JSON.parse(read(path));
  if (typeof manifest !== 'object' || manifest === null) {
    return new Map<string, unknown>();
  }
  const versions: unknown = new Map<string, unknown>(
    Object.entries(manifest),
  ).get(field);
  return typeof versions === 'object' && versions !== null
    ? new Map<string, unknown>(Object.entries(versions))
    : new Map<string, unknown>();
};

/** The version the package's `devDependencies` pin `name` at, which its checks run with. */
const devPin = (name: string) =>
  versionsIn('../../../../packages/patina/package.json', 'devDependencies').get(
    name,
  );

describe('INSTALL_COMMANDS', () => {
  it('are the README’s install commands', () => {
    expect(readmeCommands()).toEqual([...INSTALL_COMMANDS]);
  });

  it('install React Aria Components and React Aria at their latest, which Adobe releases as a pair', () => {
    const words = INSTALL_COMMANDS[0].split(' ');
    expect(words).toContain('react-aria-components');
    expect(words).toContain('react-aria');
  });
});

describe('the React Aria that Patina is built and checked with', () => {
  it('is one pair: React Aria at the exact version its React Aria Components depends on', () => {
    const components = devPin('react-aria-components');
    const aria = devPin('react-aria');
    expect(components).toMatch(/^\d+\.\d+\.\d+$/);
    expect(aria).toMatch(/^\d+\.\d+\.\d+$/);
    const installed = versionsIn(
      '../../../../packages/patina/node_modules/react-aria-components/package.json',
      'dependencies',
    );
    expect(installed.get('react-aria')).toBe(aria);
  });
});

describe('INSTALL_COMMAND_LINE', () => {
  it('is every command on one line, each run only once the one before it succeeded', () => {
    expect(INSTALL_COMMAND_LINE).not.toMatch(/\n/);
    expect(INSTALL_COMMAND_LINE.split(' && ')).toEqual([...INSTALL_COMMANDS]);
  });
});
