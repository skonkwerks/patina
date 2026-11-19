import { describe, expect, it } from 'vitest';

import { missingFields, missingReason } from './missing.js';

describe('missingFields', () => {
  it('names the empty required fields in the form order', () => {
    expect(
      missingFields([
        { label: 'Name', value: '' },
        { label: 'Email', value: 'ada@example.com' },
        { label: 'Key', value: '' },
      ]),
    ).toEqual(['Name', 'Key']);
  });

  it('counts a field of spaces alone as empty', () => {
    expect(missingFields([{ label: 'Name', value: '   ' }])).toEqual(['Name']);
  });

  it('names nothing once every field holds something', () => {
    expect(missingFields([{ label: 'Name', value: 'Ada' }])).toEqual([]);
  });
});

describe('missingReason', () => {
  it('names one field, two fields, and more, in English list form', () => {
    expect(missingReason(['Name'])).toBe('Set Name first');
    expect(missingReason(['Name', 'Email'])).toBe('Set Name and Email first');
    expect(missingReason(['Name', 'Email', 'Key'])).toBe(
      'Set Name, Email, and Key first',
    );
  });

  it('gives no reason when nothing is missing', () => {
    expect(missingReason([])).toBeUndefined();
  });
});
