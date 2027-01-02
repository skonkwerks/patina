import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';

import { CodeBlock, type CodeHighlight } from './index.js';

const code = `import { useState } from 'react';

// The number of seats in the order.
export const useSeats = () => useState(12);
`;

/** A stand-in for a highlighter: it colors a few words of this story's code. */
const highlight: CodeHighlight = (text) =>
  text
    .trimEnd()
    .split('\n')
    .map((line) =>
      line.startsWith('//')
        ? [{ text: line, kind: 'comment' }]
        : line
            .split(/(\bimport\b|\bexport\b|\bconst\b|'[^']*'|\b\d+\b|\buse\w+)/)
            .filter((piece) => piece !== '')
            .map((piece) => {
              if (/^(?:import|export|const)$/.test(piece)) {
                return { text: piece, kind: 'keyword' };
              }
              if (piece.startsWith("'")) {
                return { text: piece, kind: 'string' };
              }
              if (/^\d+$/.test(piece)) {
                return { text: piece, kind: 'constant' };
              }
              return piece.startsWith('use')
                ? { text: piece, kind: 'name' }
                : { text: piece };
            }),
    );

const meta = {
  title: 'Composites/CodeBlock',
  component: CodeBlock,
  args: { code, language: 'ts' },
  decorators: [
    (Story) => (
      <div className='w-96'>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CodeBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The text a person gets by selecting everything in the block's code. */
const selected = (region: HTMLElement) => {
  const selection = window.getSelection();
  selection?.selectAllChildren(region);
  const text = selection?.toString() ?? '';
  selection?.removeAllRanges();
  return text;
};

/** Without a title, the copy button stands beside the code. */
export const Default: Story = {
  play: async ({ canvas }) => {
    const region = canvas.getByRole('region', { name: 'ts' });
    await expect(selected(region).trimEnd()).toBe(code.trimEnd());
    await expect(
      canvas.getByRole('button', { name: 'Copy code' }),
    ).toBeVisible();
  },
};

/** Every kind of token, each readable on the surface (the accessibility check measures them). */
export const Highlighted: Story = {
  args: { title: 'useseats.ts', highlight },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('import')).toHaveClass('text-error');
    await expect(
      canvas.getByRole('button', { name: 'Copy useseats.ts' }),
    ).toBeVisible();
  },
};

/** The numbers stand beside the lines, and are neither selected with the code nor read out. */
export const LineNumbers: Story = {
  args: { title: 'useseats.ts', highlight, hasLineNumbers: true },
  play: async ({ canvas }) => {
    const region = canvas.getByRole('region', { name: 'useseats.ts' });
    await expect(within(region).getByText('4')).toBeVisible();
    await expect(selected(region).trimEnd()).toBe(code.trimEnd());
  },
};

/** A long line scrolls sideways in the block, or wraps beside its number. */
export const Wrapped: Story = {
  render: (args) => (
    <div className='flex flex-col gap-4'>
      <CodeBlock {...args} title='Scrolls' />
      <CodeBlock {...args} title='Wraps' isWrapped hasLineNumbers />
    </div>
  ),
  args: {
    code: `const message = '${'A long line of code. '.repeat(8)}';\nsend(message);`,
  },
  play: async ({ canvas }) => {
    const isWide = (name: string) => {
      const region = canvas.getByRole('region', { name });
      // `hidden` would cut a long line off, and only a script could scroll to its end.
      return (
        getComputedStyle(region).overflowX === 'auto' &&
        region.scrollWidth > region.clientWidth
      );
    };
    await expect(isWide('Scrolls')).toBe(true);
    await expect(isWide('Wraps')).toBe(false);
  },
};

/** Given a height, the code scrolls under its header. */
export const Tall: Story = {
  args: {
    title: 'numbers.txt',
    code: Array.from({ length: 120 }, (_, at) => `Line ${at + 1}`).join('\n'),
    hasLineNumbers: true,
    className: 'max-h-60',
  },
  play: async ({ canvas }) => {
    const region = canvas.getByRole('region', { name: 'numbers.txt' });
    await expect(region.scrollHeight).toBeGreaterThan(region.clientHeight);
    await expect(region.clientHeight).toBeLessThan(240);
  },
};
