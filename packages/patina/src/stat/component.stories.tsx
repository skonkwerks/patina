import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { expect } from 'storybook/test';

import { I18nProvider } from '../aria/i18n/index.js';
import { Stat, StatGroup } from './index.js';

const meta = {
  title: 'Core/Stat',
  component: StatGroup,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof StatGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The value, or a failure naming what the story expected to find. */
const present = <T,>(value: T | null | undefined, what: string): T => {
  if (value === null || value === undefined) {
    throw new Error(`no ${what}`);
  }
  return value;
};

/** The description after a term: its value. */
const valueOf = (term: Element) =>
  present(term.nextElementSibling, 'value after the label');

/** A card of the surface, as a dashboard's stats stand on. */
const Card = ({ children }: { children: ReactNode }) => (
  <div className='bg-surface border-surface-border rounded-lg border px-6'>
    {children}
  </div>
);

/** A shop's four figures, as the grid shows them. */
const ShopStats = () => (
  <>
    <Stat label='Orders' value={6} description='today' />
    <Stat label='Returns' value={0} description='in the last 7 days' />
    <Stat label='Unread reviews' value={0} description='from customers' />
    <Stat
      label='Next delivery arrives in'
      value={null}
      description='nothing on its way'
      emptyText='No delivery due'
    />
  </>
);

/** Whether an element's text stands on one line: less than one and a half of its line height. */
const isOneLine = (element: Element) => {
  const style = getComputedStyle(element);
  const line =
    style.lineHeight === 'normal'
      ? parseFloat(style.fontSize) * 1.2
      : parseFloat(style.lineHeight);
  return element.getBoundingClientRect().height < line * 1.5;
};

/**
 * A stat's parts: its box, its label and its value, and the box of the value's text as drawn, every
 * line of it (a missing value's dash, not the words assistive technology reads, which are clipped).
 */
const partsOf = (stat: Element) => {
  const label = present(stat.querySelector('dt'), 'label');
  const value = valueOf(label);
  const text = document.createRange();
  text.selectNodeContents(value.querySelector('[aria-hidden="true"]') ?? value);
  return {
    box: stat.getBoundingClientRect(),
    label,
    value,
    text: text.getBoundingClientRect(),
  };
};

/** A grid's stats, by the line each stands on, from the top. */
const linesOf = (group: Element) => {
  const lines = new Map<number, Element[]>();
  for (const stat of group.children) {
    const top = Math.round(stat.getBoundingClientRect().top);
    lines.set(top, [...(lines.get(top) ?? []), stat]);
  }
  return [...lines.entries()]
    .sort(([first], [second]) => first - second)
    .map(([, stats]) => stats);
};

/**
 * What a grid keeps at any width: each value's text inside its own stat and the stats apart; the
 * dividers on a line one height; and on a line with more than one stat, every label on one line and
 * the values level.
 */
const expectGridHolds = async (group: Element) => {
  const lines = linesOf(group);
  for (const line of lines) {
    const parts = line.map(partsOf);
    for (const [index, part] of parts.entries()) {
      await expect(part.text.left).toBeGreaterThanOrEqual(part.box.left - 0.5);
      await expect(part.text.right).toBeLessThanOrEqual(part.box.right + 0.5);
      const next = parts[index + 1];
      if (next !== undefined) {
        await expect(next.box.left).toBeGreaterThanOrEqual(part.box.right);
      }
    }
    const dividers = new Set(
      line.map((stat) => getComputedStyle(stat, '::before').height),
    );
    await expect(dividers.size).toBe(1);
    if (parts.length > 1) {
      for (const part of parts) {
        await expect(isOneLine(part.label)).toBe(true);
      }
      const tops = new Set(
        parts.map((part) => Math.round(part.value.getBoundingClientRect().top)),
      );
      await expect(tops.size).toBe(1);
    }
  }
  return lines;
};

/**
 * Independent figures of equal weight in a grid: each label a term and each value and description
 * its descriptions, so each figure is read with its label. A zero is shown as 0 and a missing value
 * as a dash, read as its `emptyText`; both are muted, so the eye goes to the one figure there is.
 * Each stat's divider is drawn in the border color of its layer.
 */
export const Grid: Story = {
  args: { children: <ShopStats /> },
  render: (args) => (
    <Card>
      <StatGroup {...args} />
    </Card>
  ),
  play: async ({ canvas, canvasElement }) => {
    const orders = canvas.getByText('6');
    await expect(orders.tagName).toBe('DD');
    await expect(orders.previousElementSibling).toHaveTextContent('Orders');
    const returns = valueOf(canvas.getByText('Returns'));
    await expect(returns).toHaveTextContent(/^0$/);
    // The missing value: a dash the eye sees and words assistive technology reads.
    const delivery = valueOf(canvas.getByText('Next delivery arrives in'));
    await expect(
      delivery.querySelector('[aria-hidden="true"]'),
    ).toHaveTextContent('–');
    await expect(delivery).toHaveTextContent('No delivery due');
    // A zero and a missing value take the description's muted color; a value there is does not.
    const muted = getComputedStyle(
      canvas.getByText('in the last 7 days'),
    ).color;
    await expect(getComputedStyle(returns).color).toBe(muted);
    await expect(getComputedStyle(delivery).color).toBe(muted);
    await expect(getComputedStyle(orders).color).not.toBe(muted);
    const group = present(canvasElement.querySelector('dl'), 'stat group');
    for (const stat of group.children) {
      await expect(stat.className).toContain('before:bg-surface-border');
    }
    await expectGridHolds(group);
  },
};

/**
 * A stat is at least as wide as its content, its label on one line: a long label takes its room,
 * and a stat that does not fit goes on to the next line, so the values on each line stay level.
 */
export const LongLabelsTakeTheirRoom: Story = {
  args: {
    children: (
      <>
        <Stat label='Orders' value={4} description='today' />
        <Stat
          label='Average time from placing an order to its delivery'
          value={3}
          description='days'
        />
        <Stat label='Returns' value={14} />
      </>
    ),
  },
  render: (args) => (
    <div className='w-[36rem]'>
      <Card>
        <StatGroup {...args} />
      </Card>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const group = present(canvasElement.querySelector('dl'), 'stat group');
    const lines = await expectGridHolds(group);
    await expect(lines.length).toBeGreaterThan(1);
  },
};

/** The widths the grid is shown at. */
const WIDTHS = [240, 480, 768, 1200] as const;
const LABELS = ['Revenue', 'Orders', 'Visitors', 'Conversion', 'Returns'];

/**
 * One to five stats at 240, 480, 768 and 1200 pixels: as many on a line as fit, all five at 1200,
 * and five on more than one line at 240. Each stat's divider stands in the middle of the gap before it, and the first stat's
 * on each line is clipped away, so none stands at the start edge.
 */
export const EveryWidth: Story = {
  args: { children: null },
  render: () => (
    <div className='flex flex-col gap-4'>
      {WIDTHS.map((width) =>
        LABELS.map((_, index) => (
          <div
            key={`${String(width)}-${String(index)}`}
            style={{ width }}
            data-width={width}
            data-count={index + 1}
          >
            <Card>
              <StatGroup>
                {LABELS.slice(0, index + 1).map((label, position) => (
                  <Stat key={label} label={label} value={position * 7} />
                ))}
              </StatGroup>
            </Card>
          </div>
        )),
      )}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const frames = [...canvasElement.querySelectorAll('[data-width]')];
    await expect(frames).toHaveLength(WIDTHS.length * LABELS.length);
    for (const frame of frames) {
      const group = present(frame.querySelector('dl'), 'stat group');
      const lines = await expectGridHolds(group);
      const count = Number(frame.getAttribute('data-count'));
      if (frame.getAttribute('data-width') === '1200') {
        await expect(lines).toHaveLength(1);
      }
      if (frame.getAttribute('data-width') === '240' && count === 5) {
        await expect(lines.length).toBeGreaterThan(1);
      }
      const style = getComputedStyle(group);
      await expect(style.overflowX).toBe('clip');
      const gap = parseFloat(style.columnGap);
      for (const line of lines) {
        const [first] = line;
        await expect(
          Math.round(present(first, 'stat').getBoundingClientRect().left),
        ).toBe(Math.round(group.getBoundingClientRect().left));
      }
      for (const stat of group.children) {
        const line = getComputedStyle(stat, '::before');
        await expect(parseFloat(line.left)).toBe(-gap / 2);
      }
    }
  },
};

/** The widths the large values are shown at. */
const LARGE_WIDTHS = [560, 900, 1400] as const;

/**
 * A value keeps its size however narrow the group: a stat whose value does not fit beside the
 * others goes on to the next line, and the stats on a line share its width.
 */
export const LargeValuesKeepTheirSize: Story = {
  args: { children: null },
  render: () => (
    <div className='flex flex-col gap-4'>
      {LARGE_WIDTHS.map((width) => (
        <div key={width} style={{ width }} data-width={width}>
          <Card>
            <StatGroup>
              <Stat label='Revenue' value='$12,480' description='this month' />
              <Stat label='Orders' value={312} description='this month' />
              <Stat label='Average basket' value='$39.95' />
              <Stat label='Lifetime revenue' value='$1,234,567' />
            </StatGroup>
          </Card>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const frame of canvasElement.querySelectorAll('[data-width]')) {
      const group = present(frame.querySelector('dl'), 'stat group');
      const lines = await expectGridHolds(group);
      for (const value of group.querySelectorAll('dt + dd')) {
        await expect(getComputedStyle(value).fontSize).toBe('48px');
        await expect(isOneLine(value)).toBe(true);
      }
      const width = frame.getAttribute('data-width');
      if (width === '1400') {
        await expect(lines).toHaveLength(1);
      }
      if (width === '560') {
        await expect(lines.length).toBeGreaterThan(1);
      }
    }
  },
};

/**
 * In a group narrower than a stat's label, as on a phone, the stat takes the group's width and its
 * label wraps; a value longer than the group breaks onto another line. Nothing leaves the group.
 */
export const OnAPhone: Story = {
  args: { children: null },
  render: () => (
    <div className='w-72'>
      <Card>
        <StatGroup>
          <Stat
            label='Average time from placing an order to its delivery'
            value={3}
            description='days'
          />
          <Stat label='Orders' value={312} />
          <Stat label='Lifetime revenue' value='$1,234,567,890' />
        </StatGroup>
      </Card>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const group = present(canvasElement.querySelector('dl'), 'stat group');
    const area = group.getBoundingClientRect();
    for (const stat of group.children) {
      await expect(stat.getBoundingClientRect().right).toBeLessThanOrEqual(
        area.right + 0.5,
      );
    }
    await expect(isOneLine(canvas.getByText(/^Average time/))).toBe(false);
    await expectGridHolds(group);
  },
};

/**
 * Right to left: the stats run from the right, and each divider stands in the gap on its right,
 * the side the stat before it is on.
 */
export const RightToLeft: Story = {
  args: { children: <ShopStats /> },
  render: (args) => (
    <I18nProvider locale='he-IL'>
      <div dir='rtl'>
        <Card>
          <StatGroup {...args} />
        </Card>
      </div>
    </I18nProvider>
  ),
  play: async ({ canvasElement }) => {
    const group = present(canvasElement.querySelector('dl'), 'stat group');
    const [first, second] = [...group.children].map((stat) =>
      stat.getBoundingClientRect(),
    );
    await expect(present(first, 'first stat').left).toBeGreaterThan(
      present(second, 'second stat').left,
    );
    const gap = parseFloat(getComputedStyle(group).columnGap);
    const line = getComputedStyle(
      present(group.children[1], 'second stat'),
      '::before',
    );
    await expect(parseFloat(line.right)).toBe(-gap / 2);
  },
};

/**
 * A lead stat beside a list: the figure that matters most, large (`lg`), and the rest as rows of a
 * label and its value, a divider between. A number is written in the locale's format.
 */
export const LeadAndList: Story = {
  args: { layout: 'list', children: null },
  render: () => (
    <Card>
      <div className='flex flex-wrap items-center gap-x-12 gap-y-5 py-4'>
        <StatGroup layout='plain' className='flex-1 basis-44'>
          <Stat
            label='Orders to pack'
            value={1234}
            description='since yesterday'
            size='lg'
          />
        </StatGroup>
        <StatGroup layout='list' className='flex-1 basis-60'>
          <Stat label='Being packed' value={0} />
          <Stat label='Shipped today' value={0} />
          <Stat label='Next pickup' value={null} emptyText='No pickup booked' />
        </StatGroup>
      </div>
    </Card>
  ),
  play: async ({ canvas, canvasElement }) => {
    const lead = canvas.getByText('1,234');
    const row = canvas.getByText('Shipped today');
    const value = valueOf(row);
    await expect(parseFloat(getComputedStyle(lead).fontSize)).toBeGreaterThan(
      parseFloat(getComputedStyle(value).fontSize) * 3,
    );
    // A row: the label at the start, the value at the end, on one line.
    const rowBox = present(row.parentElement, 'row').getBoundingClientRect();
    const labelBox = row.getBoundingClientRect();
    const valueBox = value.getBoundingClientRect();
    await expect(Math.round(labelBox.left)).toBe(Math.round(rowBox.left));
    await expect(Math.round(valueBox.right)).toBe(Math.round(rowBox.right));
    await expect(Math.abs(valueBox.bottom - labelBox.bottom)).toBeLessThan(4);
    // The rows' dividers, in the surface's border color.
    const list = present(canvasElement.querySelectorAll('dl')[1], 'list');
    await expect(list.className).toContain('divide-surface-border');
    await expect(
      getComputedStyle(present(list.children[0], 'first row'))
        .borderBottomWidth,
    ).toBe('1px');
  },
};

/** A stat on its own, outside a group, is still a description list: a plain stat on the surface. */
export const OnItsOwn: Story = {
  args: { children: null },
  render: () => (
    <Card>
      <div className='py-4'>
        <Stat label='Orders' value={6} description='today' />
      </div>
    </Card>
  ),
  play: async ({ canvas }) => {
    const label = canvas.getByText('Orders');
    await expect(label.closest('dl')).not.toBeNull();
    await expect(valueOf(label).className).toContain('text-5xl');
  },
};

/**
 * The words for a missing value come from the app's `I18nProvider` when the stat gives none: here
 * German, whose number format is German too.
 */
export const InAnotherLanguage: Story = {
  args: { layout: 'plain', children: null },
  render: () => (
    <I18nProvider
      locale='de-DE'
      messages={{ stat: { emptyText: 'Keine Daten' } }}
    >
      <Card>
        <StatGroup layout='list'>
          <Stat label='Umsatz' value={1234.5} />
          <Stat label='Nächste Abholung' value={null} />
        </StatGroup>
      </Card>
    </I18nProvider>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('1.234,5')).toBeInTheDocument();
    await expect(
      valueOf(canvas.getByText('Nächste Abholung')),
    ).toHaveTextContent('Keine Daten');
  },
};

/** Each layer, its fill, and the classes a stat's parts take on it. */
const LAYERS = [
  {
    layer: 'canvas',
    fill: 'bg-canvas',
    text: 'text-canvas-foreground',
    muted: 'text-canvas-foreground-muted',
  },
  {
    layer: 'surface',
    fill: 'bg-surface',
    text: 'text-surface-foreground',
    muted: 'text-surface-foreground-muted',
  },
  {
    layer: 'overlay',
    fill: 'bg-overlay',
    text: 'text-overlay-foreground',
    muted: 'text-overlay-foreground-muted',
  },
] as const;

/**
 * On each layer, a stat takes that layer's colors: here the page's canvas and a popover's overlay,
 * as well as the surface. Checked by the classes each part takes, since a theme may give two
 * layers the same color.
 */
export const OnEachLayer: Story = {
  args: { children: null },
  render: () => (
    <div className='flex flex-col gap-4'>
      {LAYERS.map(({ layer, fill }) => (
        <div
          key={layer}
          className={`${fill} rounded-lg p-4`}
          data-layer={layer}
        >
          <StatGroup layer={layer} layout='plain'>
            <Stat label='Orders' value={6} description='today' />
          </StatGroup>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const { layer, text, muted } of LAYERS) {
      const box = present(
        canvasElement.querySelector(`[data-layer='${layer}']`),
        layer,
      );
      const label = present(box.querySelector('dt'), 'label');
      const value = valueOf(label);
      const description = present(value.nextElementSibling, 'description');
      await expect(label.className).toContain(muted);
      await expect(value.className).toContain(text);
      await expect(value.className).not.toContain(muted);
      await expect(description.className).toContain(muted);
    }
  },
};
