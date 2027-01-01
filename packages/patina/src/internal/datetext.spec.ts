import { describe, expect, it } from 'vitest';

import { withPlainSpaces } from './datetext.js';

describe('withPlainSpaces', () => {
  it('writes a narrow and a thin space as an ordinary one', () => {
    expect(withPlainSpaces('4:00\u202FPM\u2009–\u20095:00\u202FPM')).toBe(
      '4:00 PM – 5:00 PM',
    );
  });

  it('leaves the spaces that keep words together', () => {
    expect(withPlainSpaces('4\u00A0h')).toBe('4\u00A0h');
  });
});
