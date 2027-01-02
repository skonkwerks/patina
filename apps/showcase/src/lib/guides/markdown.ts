import type { Guide, GuidePart } from './types.js';

const row = (cells: readonly string[]) => `| ${cells.join(' | ')} |`;

const partMarkdown = (part: GuidePart, level: string): string =>
  [
    `${level} ${part.title}`,
    ...(part.texts ?? []),
    ...(part.code ?? []).map(
      ({ language, title, text }) =>
        `${title}:\n\n\`\`\`${language}\n${text}\n\`\`\``,
    ),
    ...(part.table === undefined
      ? []
      : [
          [
            row(part.table.headings),
            row(['---', '---']),
            ...part.table.rows.map(row),
          ].join('\n'),
        ]),
  ].join('\n\n');

/** A guide's page in Markdown, for a coding agent. */
export const guideMarkdown = (guide: Guide): string =>
  `${[
    `# ${guide.title}`,
    guide.summary,
    ...guide.sections.flatMap((section) => [
      partMarkdown(section, '##'),
      ...(section.parts ?? []).map((part) => partMarkdown(part, '###')),
    ]),
  ].join('\n\n')}\n`;
