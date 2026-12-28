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

/** The version the package's `devDependencies` pin `name` at, which its checks run with. */
const devPin = (name: string): unknown => {
  const manifest: unknown = JSON.parse(
    read('../../../../packages/patina/package.json'),
  );
  if (
    typeof manifest !== 'object' ||
    manifest === null ||
    !('devDependencies' in manifest)
  ) {
    return undefined;
  }
  const pins: unknown = manifest.devDependencies;
  if (typeof pins !== 'object' || pins === null) {
    return undefined;
  }
  return new Map<string, unknown>(Object.entries(pins)).get(name);
};

describe('INSTALL_COMMANDS', () => {
  it('are the README’s install commands', () => {
    expect(readmeCommands()).toEqual([...INSTALL_COMMANDS]);
  });

  it('install React Aria at the version Patina is built and checked with', () => {
    const pin = devPin('react-aria');
    expect(typeof pin).toBe('string');
    expect(INSTALL_COMMANDS[0]).toContain(` react-aria@${String(pin)} `);
  });
});

describe('INSTALL_COMMAND_LINE', () => {
  it('is every command on one line, each run only once the one before it succeeded', () => {
    expect(INSTALL_COMMAND_LINE).not.toMatch(/\n/);
    expect(INSTALL_COMMAND_LINE.split(' && ')).toEqual([...INSTALL_COMMANDS]);
  });
});
