import { describe, expect, it } from 'vitest';

import { keepsItsPress, usesArrowKeys } from './keytarget.js';

const element = (localName: string, type?: string) => ({
  localName,
  type,
  isContentEditable: false,
});

describe('usesArrowKeys', () => {
  it('leaves the arrows to text entry, native choices, and players', () => {
    expect(usesArrowKeys(element('input'))).toBe(true);
    expect(usesArrowKeys(element('input', 'text'))).toBe(true);
    expect(usesArrowKeys(element('input', 'range'))).toBe(true);
    expect(usesArrowKeys(element('input', 'radio'))).toBe(true);
    expect(usesArrowKeys(element('textarea'))).toBe(true);
    expect(usesArrowKeys(element('select'))).toBe(true);
    expect(usesArrowKeys(element('video'))).toBe(true);
    expect(usesArrowKeys(element('audio'))).toBe(true);
    expect(usesArrowKeys({ ...element('div'), isContentEditable: true })).toBe(
      true,
    );
  });

  it('takes them from buttons, checkboxes, and plain elements', () => {
    expect(usesArrowKeys(element('button'))).toBe(false);
    expect(usesArrowKeys(element('input', 'checkbox'))).toBe(false);
    expect(usesArrowKeys(element('input', 'submit'))).toBe(false);
    expect(usesArrowKeys(element('section'))).toBe(false);
    expect(usesArrowKeys(element('a'))).toBe(false);
  });
});

describe('keepsItsPress', () => {
  it('leaves the press to inputs, selects, text areas, and editable text', () => {
    expect(keepsItsPress(element('input', 'text'))).toBe(true);
    expect(keepsItsPress(element('input', 'checkbox'))).toBe(true);
    expect(keepsItsPress(element('select'))).toBe(true);
    expect(keepsItsPress(element('textarea'))).toBe(true);
    expect(keepsItsPress({ ...element('div'), isContentEditable: true })).toBe(
      true,
    );
  });

  it('takes it from buttons, players, and plain elements', () => {
    expect(keepsItsPress(element('button'))).toBe(false);
    expect(keepsItsPress(element('video'))).toBe(false);
    expect(keepsItsPress(element('img'))).toBe(false);
  });
});
