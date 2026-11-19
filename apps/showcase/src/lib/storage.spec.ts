import { afterEach, describe, expect, it, vi } from 'vitest';

import { readStorage, writeStorage } from './storage.js';

const memoryStorage = () => {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
  };
};

const failing = {
  getItem: () => {
    throw new Error('blocked');
  },
  setItem: () => {
    throw new Error('full');
  },
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('readStorage and writeStorage', () => {
  it('keep a device preference locally, and state of the tab in its session', () => {
    vi.stubGlobal('localStorage', memoryStorage());
    vi.stubGlobal('sessionStorage', memoryStorage());
    writeStorage('patina.theme.mode', 'dark');
    writeStorage('patina.sidebar.collapsed', 'true', 'session');
    expect(readStorage('patina.theme.mode')).toBe('dark');
    expect(readStorage('patina.theme.mode', 'session')).toBeNull();
    expect(readStorage('patina.sidebar.collapsed', 'session')).toBe('true');
  });

  it('read nothing stored and skip a write when storage refuses', () => {
    vi.stubGlobal('localStorage', failing);
    expect(readStorage('patina.theme.mode')).toBeNull();
    expect(() => writeStorage('patina.theme.mode', 'dark')).not.toThrow();
  });

  it('read nothing stored and skip a write when merely naming the storage throws', () => {
    vi.stubGlobal('localStorage', undefined);
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get: () => {
        throw new Error('site data blocked');
      },
    });
    expect(readStorage('patina.theme.mode')).toBeNull();
    expect(() => writeStorage('patina.theme.mode', 'dark')).not.toThrow();
  });
});
