import { describe, expect, it } from 'vitest';

import type { Project, ProjectDraft } from '../../lib/projects.js';
import { projectsReducer } from './reducer.js';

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

describe('projectsReducer', () => {
  it('adds a project at the top', () => {
    expect(
      projectsReducer([borealis], { type: 'ADD', payload: atlas }),
    ).toEqual([atlas, borealis]);
  });

  it('replaces the fields of the project it updates, keeping its id and place', () => {
    const renamed = { ...draft, name: 'Atlas 2', progress: 50 };
    expect(
      projectsReducer([atlas, borealis], {
        type: 'UPDATE',
        payload: { id: 'atlas', draft: renamed },
      }),
    ).toEqual([{ id: 'atlas', ...renamed }, borealis]);
  });

  it('leaves the projects as they are when the one it updates is gone', () => {
    expect(
      projectsReducer([borealis], {
        type: 'UPDATE',
        payload: { id: 'atlas', draft },
      }),
    ).toEqual([borealis]);
  });

  it('removes the project it names, and only that one', () => {
    expect(
      projectsReducer([atlas, borealis], {
        type: 'REMOVE',
        payload: { id: 'atlas' },
      }),
    ).toEqual([borealis]);
  });

  it('applies a sequence of changes in order', () => {
    const steps = [
      { type: 'ADD', payload: borealis },
      { type: 'UPDATE', payload: { id: 'borealis', draft } },
      { type: 'REMOVE', payload: { id: 'atlas' } },
    ] as const;
    expect(steps.reduce(projectsReducer, [atlas])).toEqual([
      { id: 'borealis', ...draft },
    ]);
  });
});
