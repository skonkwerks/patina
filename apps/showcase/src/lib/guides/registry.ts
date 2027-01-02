import { ssrGuide } from './ssr.js';
import type { Guide, GuideCode } from './types.js';
import { viteGuide } from './vite.js';

/** Every guide, each on a page of its own. */
export const guides: readonly Guide[] = [viteGuide, ssrGuide];

/** All the code of a guide, from its top to its end. */
export const guideCode = (guide: Guide): readonly GuideCode[] =>
  guide.sections
    .flatMap((section) => [section, ...(section.parts ?? [])])
    .flatMap(({ code }) => code ?? []);
