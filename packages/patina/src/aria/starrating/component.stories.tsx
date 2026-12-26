import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { I18nProvider } from 'react-aria-components';
import { expect, waitFor, within } from 'storybook/test';

import { pressTab } from '../../internal/keyboard.testing.js';
import { Button } from '../button/index.js';
import { StarRating } from './index.js';

/** The rating in words, as an app gives them. */
const ratingText = (value: number) =>
  value === 0 ? 'No rating' : value === 1 ? '1 star' : `${value} stars`;

const meta = {
  title: 'Aria/StarRating',
  component: StarRating,
  args: { 'aria-label': 'Rating', valueText: ratingText },
} satisfies Meta<typeof StarRating>;

export default meta;
type Story = StoryObj<typeof meta>;

/** How many of an element's stars are filled. */
const filledStars = (element: HTMLElement) =>
  element.querySelectorAll('.tabler-icon-star-filled').length;

/** A rating and the line that says what it holds, between two controls. */
const RatedPhoto = () => {
  const [rating, setRating] = useState(0);
  return (
    <div className='flex flex-col items-start gap-3'>
      <Button>Before</Button>
      <StarRating
        aria-label='Rating'
        valueText={ratingText}
        value={rating}
        onChange={setRating}
      />
      <p className='text-canvas-foreground text-sm'>
        {`Rated: ${ratingText(rating)}`}
      </p>
      <Button>After</Button>
    </div>
  );
};

/**
 * One Tab stop, a slider from 0 (no rating) to 5 named by the app and valued in its words. The
 * arrow keys set one star more or less, Home clears it, End sets five, and a digit from 0 to 5 sets
 * that many. A press on a star sets that many, and a press on the star already set clears it; the
 * pointer over a star shows what a press would set.
 */
export const Default: Story = {
  render: () => <RatedPhoto />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const document = canvasElement.ownerDocument;
    const rating = canvas.getByRole('slider', { name: 'Rating' });
    const said = () => canvas.getByText(/^Rated:/);
    await expect(rating).toHaveAttribute('aria-valuetext', 'No rating');
    await expect(rating).toHaveAttribute('aria-valuemin', '0');
    await expect(rating).toHaveAttribute('aria-valuemax', '5');
    await expect(filledStars(rating)).toBe(0);

    // One Tab stop, with the focus ring for the keyboard.
    pressTab(document);
    pressTab(document);
    await expect(rating).toHaveFocus();
    await expect(getComputedStyle(rating).outlineWidth).toBe('2px');

    await userEvent.keyboard('4');
    await expect(rating).toHaveAttribute('aria-valuenow', '4');
    await expect(rating).toHaveAttribute('aria-valuetext', '4 stars');
    await expect(said()).toHaveTextContent('Rated: 4 stars');
    await expect(filledStars(rating)).toBe(4);
    await userEvent.keyboard('{ArrowRight}');
    await expect(rating).toHaveAttribute('aria-valuenow', '5');
    await userEvent.keyboard('{ArrowRight}');
    await expect(rating).toHaveAttribute('aria-valuenow', '5');
    await userEvent.keyboard('{ArrowLeft}{ArrowDown}');
    await expect(rating).toHaveAttribute('aria-valuenow', '3');
    await userEvent.keyboard('{ArrowUp}');
    await expect(rating).toHaveAttribute('aria-valuenow', '4');
    await userEvent.keyboard('{Home}');
    await expect(rating).toHaveAttribute('aria-valuetext', 'No rating');
    await userEvent.keyboard('{End}');
    await expect(rating).toHaveAttribute('aria-valuenow', '5');
    await userEvent.keyboard('0');
    await expect(said()).toHaveTextContent('Rated: No rating');
    await userEvent.keyboard('7');
    await expect(rating).toHaveAttribute('aria-valuenow', '0');

    pressTab(document);
    await expect(canvas.getByRole('button', { name: 'After' })).toHaveFocus();

    // A press on a star sets that many; on the star already set, it clears the rating.
    const stars = [...rating.children].filter(
      (star): star is HTMLElement => star instanceof HTMLElement,
    );
    const third = stars[2];
    if (third === undefined) {
      throw new Error('The rating has no third star.');
    }
    await userEvent.hover(stars[1] ?? third);
    await expect(filledStars(rating)).toBe(2);
    await expect(said()).toHaveTextContent('Rated: No rating');
    await userEvent.click(third);
    await expect(said()).toHaveTextContent('Rated: 3 stars');
    await expect(filledStars(rating)).toBe(3);
    // The press moves the focus to the rating, as a press on a slider's track does, with no ring
    // for the pointer.
    await expect(rating).toHaveFocus();
    await expect(getComputedStyle(rating).outlineWidth).toBe('0px');
    // A key shows its own outcome, not the preview under the pointer, as a press does.
    await userEvent.hover(stars[0] ?? third);
    await expect(filledStars(rating)).toBe(1);
    await userEvent.keyboard('5');
    await expect(said()).toHaveTextContent('Rated: 5 stars');
    await expect(filledStars(rating)).toBe(5);
    await userEvent.keyboard('3');
    await userEvent.click(third);
    await expect(said()).toHaveTextContent('Rated: No rating');
    await expect(filledStars(rating)).toBe(0);
    // The pointer's leaving ends the preview.
    await userEvent.hover(stars[3] ?? third);
    await expect(filledStars(rating)).toBe(4);
    await userEvent.unhover(rating);
    await expect(filledStars(rating)).toBe(0);
  },
};

/** In a right-to-left layout, the stars run from the right, and the left arrow sets one more. */
export const RightToLeft: Story = {
  render: (args) => (
    <I18nProvider locale='ar-EG'>
      <div dir='rtl'>
        <StarRating {...args} defaultValue={2} />
      </div>
    </I18nProvider>
  ),
  play: async ({ canvas, userEvent }) => {
    const rating = canvas.getByRole('slider', { name: 'Rating' });
    await userEvent.click(rating);
    await userEvent.keyboard('{ArrowLeft}');
    await expect(rating).toHaveAttribute('aria-valuenow', '3');
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    await expect(rating).toHaveAttribute('aria-valuenow', '1');
    const [first, , , , last] = [...rating.children];
    if (first === undefined || last === undefined) {
      throw new Error('The rating draws fewer than five stars.');
    }
    await expect(first.getBoundingClientRect().left).toBeGreaterThan(
      last.getBoundingClientRect().left,
    );
  },
};

/**
 * With a reason it cannot be changed: it stays a Tab stop and says why on focus and hover, and
 * neither a key nor a press changes it. A key it takes is still prevented, so a host's own
 * shortcuts skip it, as while it is pending.
 */
export const DisabledWithReason: Story = {
  args: {
    defaultValue: 3,
    disabledReason: 'Ratings are saved once the photo is uploaded',
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    const rating = canvas.getByRole('slider', { name: 'Rating' });
    await expect(rating).toHaveAttribute('aria-disabled', 'true');
    pressTab(canvasElement.ownerDocument);
    await expect(rating).toHaveFocus();
    await expect(await page.findByRole('tooltip')).toHaveTextContent(
      'Ratings are saved once the photo is uploaded',
    );
    // Read on the document, after React's own listeners, as a host's shortcuts would see the keys.
    const document = canvasElement.ownerDocument;
    const prevented: string[] = [];
    const record = (event: KeyboardEvent) => {
      if (event.defaultPrevented) {
        prevented.push(event.key);
      }
    };
    document.addEventListener('keydown', record);
    try {
      await userEvent.keyboard('5');
      await userEvent.keyboard('{Home}');
    } finally {
      document.removeEventListener('keydown', record);
    }
    await expect(prevented).toEqual(['5', 'Home']);
    const first = rating.children[0];
    if (first instanceof HTMLElement) {
      await userEvent.click(first);
    }
    await expect(rating).toHaveAttribute('aria-valuenow', '3');
    await expect(filledStars(rating)).toBe(3);
  },
};

/**
 * Moves the mouse from one element to another as a browser does, naming where it comes from and
 * where it goes. Storybook's bundled user-event (storybook 10.6.7, `dist/test/index.js`, its
 * pointer events) gives its over and out events no related target, so React takes each of its
 * moves as an entry from outside the page and starts the hover of every element under it again,
 * which hides a hover that has ended while the pointer stayed inside. It goes once Storybook's
 * bundled user-event gives its moves their related targets.
 */
const movePointer = (from: Element, to: Element) => {
  const init = { bubbles: true, composed: true, pointerType: 'mouse' };
  from.dispatchEvent(
    new PointerEvent('pointerout', { ...init, relatedTarget: to }),
  );
  to.dispatchEvent(
    new PointerEvent('pointerover', { ...init, relatedTarget: from }),
  );
};

/** Whether the rating shows the pending spinner (Patina's ring), not a star. */
const hasSpinner = (element: HTMLElement) =>
  element.querySelector('circle') !== null;

/**
 * A rating whose change is saved, inside a host with shortcuts of its own, as a viewer that sets
 * the rating with its digits: the host skips a key the rating took, which the rating prevents. The
 * button answers the write.
 */
const SavedRating = () => {
  const [stored, setStored] = useState(2);
  const [writing, setWriting] = useState<number>();
  const [lastKey, setLastKey] = useState('none');
  return (
    <div
      className='flex flex-col items-start gap-3'
      onKeyDown={(event) => {
        setLastKey(
          `${event.key} ${event.defaultPrevented ? 'taken' : 'left to the host'}`,
        );
      }}
    >
      <div className='flex items-center gap-3'>
        <StarRating
          aria-label='Rating'
          valueText={ratingText}
          value={stored}
          isPending={writing !== undefined}
          pendingText='Saving'
          onChange={setWriting}
        />
        <span className='text-canvas-foreground text-sm'>Beside</span>
      </div>
      <p className='text-canvas-foreground text-sm'>{`Last key: ${lastKey}`}</p>
      <Button
        onPress={() => {
          if (writing !== undefined) {
            setStored(writing);
            setWriting(undefined);
          }
        }}
      >
        Answer the write
      </Button>
    </div>
  );
};

/**
 * While its write is on its way: a spinner after the stars, in a square the rating always keeps, so
 * nothing beside it moves; the rating keeps the focus and its name, is reported disabled and is
 * described by its pending words, and shows the stored rating until the write is answered. A key it
 * takes is prevented, so a host's shortcuts skip it, pending or not; while pending, neither a key
 * nor a press changes it, and a preview after the write is answered ends when the pointer leaves.
 */
export const Pending: Story = {
  render: () => <SavedRating />,
  play: async ({ canvas, userEvent }) => {
    const rating = canvas.getByRole('slider', { name: 'Rating' });
    const beside = canvas.getByText('Beside');
    const lastKey = () => canvas.getByText(/^Last key:/);
    const besideAt = beside.getBoundingClientRect().left;
    await expect(hasSpinner(rating)).toBe(false);
    await expect(rating).not.toHaveAttribute('aria-disabled');
    await expect(rating).not.toHaveAttribute('aria-describedby');

    await userEvent.click(rating);
    await userEvent.keyboard('4');
    await expect(lastKey()).toHaveTextContent('Last key: 4 taken');
    // The write is on its way: the stored rating, the spinner, the words, and the focus kept.
    await expect(hasSpinner(rating)).toBe(true);
    await expect(rating).toHaveAttribute('aria-valuenow', '2');
    await expect(rating).toHaveAttribute('aria-disabled', 'true');
    await expect(rating).toHaveAccessibleDescription('Saving');
    await expect(rating).toHaveFocus();
    await expect(beside.getBoundingClientRect().left).toBe(besideAt);

    // While pending, a key it takes is still prevented, and neither a key nor a press changes it.
    await userEvent.keyboard('5');
    await expect(lastKey()).toHaveTextContent('Last key: 5 taken');
    await userEvent.keyboard('{ArrowLeft}');
    await expect(lastKey()).toHaveTextContent('Last key: ArrowLeft taken');
    await expect(rating).toHaveAttribute('aria-valuenow', '2');
    const first = rating.children[0];
    if (!(first instanceof HTMLElement)) {
      throw new Error('The rating has no first star.');
    }
    await userEvent.hover(first);
    await expect(filledStars(rating)).toBe(2);
    await userEvent.click(first);
    await expect(rating).toHaveAttribute('aria-valuenow', '2');
    await expect(filledStars(rating)).toBe(2);
    await expect(rating).toHaveAttribute('aria-describedby');

    // Answered while the pointer stays on the stars (a click that moves neither the pointer nor
    // the focus): the rating shows what was stored and takes its keys again.
    canvas.getByRole('button', { name: 'Answer the write' }).click();
    await waitFor(() => expect(hasSpinner(rating)).toBe(false));
    await expect(rating).toHaveAttribute('aria-valuenow', '4');
    await expect(filledStars(rating)).toBe(4);
    await expect(rating).not.toHaveAttribute('aria-disabled');
    await expect(rating).not.toHaveAttribute('aria-describedby');
    await expect(beside.getBoundingClientRect().left).toBe(besideAt);
    // A preview under the pointer then ends when the pointer leaves the rating, though its hover
    // was held still while the write was on its way.
    const last = rating.children[4];
    if (!(last instanceof HTMLElement)) {
      throw new Error('The rating has no fifth star.');
    }
    // React renders a pointer's move later, not at once, as it does for every continuous event.
    movePointer(first, last);
    await waitFor(() => expect(filledStars(rating)).toBe(5));
    movePointer(last, beside);
    await waitFor(() => expect(filledStars(rating)).toBe(4));
    await expect(rating).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(lastKey()).toHaveTextContent('Last key: ArrowLeft taken');
    await expect(hasSpinner(rating)).toBe(true);
  },
};

/**
 * Disabled with nothing to say, as a disabled button: out of the Tab order, reported disabled, and
 * neither a press nor a key changes it.
 */
export const Disabled: Story = {
  render: () => (
    <div className='flex flex-col items-start gap-3'>
      <Button>Before</Button>
      <StarRating
        aria-label='Rating'
        valueText={ratingText}
        defaultValue={3}
        isDisabled
      />
      <Button>After</Button>
    </div>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const document = canvasElement.ownerDocument;
    const rating = canvas.getByRole('slider', { name: 'Rating' });
    await expect(rating).toHaveAttribute('aria-disabled', 'true');
    pressTab(document);
    pressTab(document);
    await expect(canvas.getByRole('button', { name: 'After' })).toHaveFocus();
    const first = rating.children[0];
    if (!(first instanceof HTMLElement)) {
      throw new Error('The rating has no first star.');
    }
    await userEvent.hover(first);
    await expect(filledStars(rating)).toBe(3);
    await userEvent.click(first);
    await expect(rating).toHaveAttribute('aria-valuenow', '3');
    await expect(filledStars(rating)).toBe(3);
    await expect(getComputedStyle(rating).opacity).toBe('0.5');
  },
};

/**
 * A rating shown, not changed: a picture named by its value, out of the Tab order, at `sm` small
 * enough for a grid tile (12px stars), or at the control's size.
 */
export const ReadOnly: Story = {
  render: () => (
    <div className='flex flex-col items-start gap-3'>
      <Button>Before</Button>
      <StarRating isReadOnly value={4} valueText={ratingText} size='sm' />
      <StarRating isReadOnly value={2} valueText={ratingText} />
      <Button>After</Button>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const document = canvasElement.ownerDocument;
    const small = canvas.getByRole('img', { name: '4 stars' });
    await expect(filledStars(small)).toBe(4);
    await expect(small.firstElementChild?.getBoundingClientRect().width).toBe(
      12,
    );
    await expect(canvas.getByRole('img', { name: '2 stars' })).toBeVisible();
    await expect(canvas.queryByRole('slider')).toBe(null);
    pressTab(document);
    pressTab(document);
    await expect(canvas.getByRole('button', { name: 'After' })).toHaveFocus();
  },
};
