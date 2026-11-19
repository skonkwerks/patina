import { describe, expect, it } from 'vitest';

import { fieldsReducer } from './fields.js';

type Profile = { name: string; seats: number; isPublic: boolean };
const start: Profile = { name: 'Atlas', seats: 3, isPublic: false };

describe('fieldsReducer', () => {
  it('sets the field it names, and leaves the others as they were', () => {
    expect(
      fieldsReducer(start, {
        type: 'SET',
        payload: { field: 'seats', value: 5 },
      }),
    ).toEqual({ name: 'Atlas', seats: 5, isPublic: false });
  });

  it('returns a new state, never changing the one it was given', () => {
    const next = fieldsReducer(start, {
      type: 'SET',
      payload: { field: 'name', value: 'Borealis' },
    });
    expect(next).not.toBe(start);
    expect(start.name).toBe('Atlas');
  });

  it('applies edits in order, the last value of a field winning', () => {
    const edits = [
      { type: 'SET', payload: { field: 'name', value: 'Borealis' } },
      { type: 'SET', payload: { field: 'isPublic', value: true } },
      { type: 'SET', payload: { field: 'name', value: 'Cascade' } },
    ] as const;
    expect(edits.reduce(fieldsReducer<Profile>, start)).toEqual({
      name: 'Cascade',
      seats: 3,
      isPublic: true,
    });
  });
});
