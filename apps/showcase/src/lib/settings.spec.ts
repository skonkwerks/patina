import { describe, expect, it } from 'vitest';

import { defaultSettings, isSameSettings } from './settings.js';

describe('isSameSettings', () => {
  it('holds for two settings that say the same', () => {
    expect(isSameSettings(defaultSettings(), defaultSettings())).toBe(true);
  });

  it('fails on a difference in any one field', () => {
    const start = defaultSettings();
    const changed = [
      { ...start, name: 'Ben Okafor' },
      { ...start, email: 'ben@example.com' },
      { ...start, timeZone: 'Europe/London' },
      { ...start, weekStart: 'sunday' },
      { ...start, emailsDigest: !start.emailsDigest },
      { ...start, emailsMentions: !start.emailsMentions },
    ] as const;
    for (const settings of changed) {
      expect(isSameSettings(settings, start)).toBe(false);
    }
  });
});
