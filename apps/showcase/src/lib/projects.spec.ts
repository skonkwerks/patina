import { describe, expect, it } from 'vitest';

import {
  countByStatus,
  isSameDraft,
  type Project,
  type ProjectDraft,
  seedProjects,
} from './projects.js';

const draft: ProjectDraft = {
  name: 'Atlas',
  lead: 'Ana Ruiz',
  status: 'onTrack',
  due: '2026-12-04',
  progress: 10,
  budget: 12000,
  summary: 'Map every service the platform runs.',
};
const atlas: Project = { id: 'atlas', ...draft };
const borealis: Project = {
  ...draft,
  id: 'borealis',
  name: 'Borealis',
  status: 'blocked',
};

describe('countByStatus', () => {
  it('counts the projects in each status, and zero for a status none is in', () => {
    expect(countByStatus([atlas, borealis, atlas])).toEqual({
      onTrack: 2,
      atRisk: 0,
      blocked: 1,
      done: 0,
    });
  });
});

describe('seedProjects', () => {
  it('starts with projects in every status, each with its own id', () => {
    const counts = countByStatus(seedProjects);
    expect(Object.values(counts).every((count) => count > 0)).toBe(true);
    expect(new Set(seedProjects.map((project) => project.id)).size).toBe(
      seedProjects.length,
    );
  });
});

describe('isSameDraft', () => {
  it('holds for two drafts that say the same', () => {
    expect(isSameDraft(draft, { ...draft })).toBe(true);
    expect(
      isSameDraft(
        { ...draft, budget: Number.NaN },
        { ...draft, budget: Number.NaN },
      ),
    ).toBe(true);
  });

  it('fails on a difference in any one field, an emptied number included', () => {
    const changed = [
      { ...draft, name: 'Atlas 2' },
      { ...draft, lead: 'Ben Okafor' },
      { ...draft, status: 'blocked' },
      { ...draft, due: '2027-01-04' },
      { ...draft, progress: 11 },
      { ...draft, budget: Number.NaN },
      { ...draft, summary: '' },
    ] as const;
    for (const other of changed) {
      expect(isSameDraft(other, draft)).toBe(false);
    }
  });
});
