import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';

import { LinkButton } from '../aria/link/index.js';
import { focusPageHeading } from '../header/index.js';
import { Hero } from './index.js';

/** A plain decorative backdrop: a wash of the primary color toward the end, faint at the start. */
const Wash = () => (
  <div className='from-primary/0 to-primary/30 size-full bg-gradient-to-r from-40%' />
);

const meta = {
  title: 'Core/Hero',
  component: Hero,
  parameters: { layout: 'padded' },
  args: {
    title: 'Ship the launch with confidence',
    description:
      'Plans, owners and status for every launch, in one place, kept current by the people doing the work.',
    actions: (
      <>
        <LinkButton href='#start' variant='solid' tone='primary' size='lg'>
          Get started
        </LinkButton>
        <LinkButton href='#tour' size='lg'>
          Take the tour
        </LinkButton>
      </>
    ),
    backdrop: <Wash />,
  },
} satisfies Meta<typeof Hero>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * The hero: a section named by its headline, a heading one level under the page's own; the lead
 * and the ways in under it; the backdrop behind, hidden from assistive technology and letting the
 * pointer through to what lies over it.
 */
export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    const heading = canvas.getByRole('heading', {
      level: 2,
      name: 'Ship the launch with confidence',
    });
    await expect(
      canvas.getByRole('region', { name: 'Ship the launch with confidence' }),
    ).toContainElement(heading);
    const backdrop = canvasElement.querySelector('[aria-hidden="true"]');
    if (!(backdrop instanceof HTMLElement)) {
      throw new Error('the hero has no backdrop');
    }
    await expect(getComputedStyle(backdrop).pointerEvents).toBe('none');
    // The copy stands over the backdrop: with the backdrop taking the pointer for this one check,
    // what the pointer finds at the headline is still the headline.
    backdrop.style.pointerEvents = 'auto';
    const box = heading.getBoundingClientRect();
    const found = canvasElement.ownerDocument.elementFromPoint(
      box.left + 4,
      box.top + box.height / 2,
    );
    backdrop.style.pointerEvents = '';
    await expect(found).toBe(heading);
    // The backdrop is masked out from behind the copy's column, so the copy keeps its contrast.
    await expect(getComputedStyle(backdrop).maskImage).toMatch(
      /transparent|rgba\(0, 0, 0, 0\)/,
    );
    await expect(
      canvas.getByRole('link', { name: 'Get started' }),
    ).toBeVisible();
  },
};

/**
 * A hero that opens a page with no other heading takes the first level, and is the page's heading
 * the focus moves to after a navigation.
 */
export const OpensThePage: Story = {
  args: { level: 1 },
  play: async ({ canvas }) => {
    const heading = canvas.getByRole('heading', {
      level: 1,
      name: 'Ship the launch with confidence',
    });
    focusPageHeading();
    await expect(heading).toHaveFocus();
  },
};
