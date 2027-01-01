import { describe, expect, it } from 'vitest';

import { componentDocs } from './docs/registry.js';
import { reactAriaAddress } from './reactaria.js';

describe('reactAriaAddress', () => {
  it('has a page for every component that wraps one of React Aria', () => {
    expect(
      componentDocs
        .filter(
          (doc) =>
            doc.source.startsWith('aria/') &&
            reactAriaAddress(doc) === undefined,
        )
        .map(({ name }) => name),
      // These two are Patina's own, on React Aria's hooks.
    ).toEqual(['StarRating', 'useFileDrop']);
  });

  it('takes the page the text links to, or that of what it is built on', () => {
    expect(
      reactAriaAddress({
        name: 'Gauge',
        inherited: 'See [Meter](https://react-aria.adobe.com/Meter).',
      }),
    ).toBe('https://react-aria.adobe.com/Meter');
    expect(reactAriaAddress({ name: 'ActionMenu' })).toBe(
      'https://react-aria.adobe.com/Menu',
    );
    expect(reactAriaAddress({ name: 'PieChart' })).toBeUndefined();
  });
});
