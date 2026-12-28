import { describe, expect, it } from 'vitest';

import { graphemesOf, nameInitials } from './initials.js';

/** The initials as they are drawn: their characters, one after the other. */
const drawn = (name: string, locale = 'en-US') =>
  nameInitials(name, locale).join('');

describe('nameInitials', () => {
  it('takes the first letter of the first word and of the last', () => {
    expect(nameInitials('Ana Silva', 'en-US')).toEqual(['A', 'S']);
    expect(drawn('Ana Maria da Silva')).toBe('AS');
  });

  it('takes one letter from a name of one word', () => {
    expect(nameInitials('Cher', 'en-US')).toEqual(['C']);
    expect(drawn('王小明', 'zh-CN')).toBe('王');
  });

  it('upper-cases in the locale', () => {
    expect(drawn('ana silva')).toBe('AS');
    expect(drawn('ilker inan', 'tr-TR')).toBe('İİ');
  });

  it('keeps an accented letter whole, however it is encoded', () => {
    // "É" written as "E" followed by a combining acute accent: one character, not two.
    expect(nameInitials('Élodie Dupont', 'fr-FR')).toEqual(['É', 'D']);
    expect(drawn('Ñuño Pérez', 'es-ES')).toBe('ÑP');
  });

  it('passes over words that start with neither a letter nor a digit', () => {
    expect(drawn('Ana Silva (she/her)')).toBe('AS');
    expect(drawn('  Ana   Silva  ')).toBe('AS');
  });

  it('gives a name with no such word its own first character, kept whole', () => {
    expect(nameInitials('\u{1F431}', 'en-US')).toEqual(['\u{1F431}']);
    // A woman technologist: three code points joined into one character.
    const technologist = '\u{1F469}\u200D\u{1F4BB}';
    expect(nameInitials(technologist, 'en-US')).toEqual([technologist]);
    expect(drawn(`${technologist} dev`)).toBe('D');
  });

  it('gives a name of no such word the first letter in it, and one of none no initials', () => {
    expect(nameInitials('(guest)', 'en-US')).toEqual(['G']);
    expect(nameInitials('???', 'en-US')).toEqual([]);
  });

  it('gives an empty name no initials', () => {
    expect(nameInitials('', 'en-US')).toEqual([]);
    expect(nameInitials('   ', 'en-US')).toEqual([]);
  });

  it('reads a right-to-left name in its own order', () => {
    expect(nameInitials('دانا كوهين', 'ar')).toEqual(['د', 'ك']);
  });

  it('counts a text in characters as a reader does', () => {
    expect(graphemesOf('AS', 'en-US')).toEqual(['A', 'S']);
    expect(graphemesOf('E\u0301D', 'fr-FR')).toEqual(['E\u0301', 'D']);
  });
});
