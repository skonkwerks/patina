import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';

import { BUILT_IN_THEMES } from '../composites/themepicker/index.js';
import { ThemeSwatch } from './index.js';

const meta = {
  title: 'Core/ThemeSwatch',
  component: ThemeSwatch,
  args: { theme: 'nord' },
} satisfies Meta<typeof ThemeSwatch>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The colors a strip draws, in order. */
const colorsOf = (strip: Element | null | undefined) =>
  [...(strip?.children ?? [])].map(
    (color) => getComputedStyle(color).backgroundColor,
  );

/**
 * Each built-in theme beside its name, in the page's own mode, whatever theme the page has. Each names
 * the colors that define it, so no two strips are alike.
 */
export const BuiltInThemes: Story = {
  render: (args) => (
    <ul className='bg-surface text-surface-foreground flex w-72 flex-col gap-3 p-4 text-sm'>
      {BUILT_IN_THEMES.map(({ id, name }) => (
        <li key={id} className='flex items-center gap-3'>
          <span className='w-24'>{name}</span>
          <ThemeSwatch {...args} theme={id} className='h-5 flex-1' />
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvasElement }) => {
    const strips = [
      ...canvasElement.querySelectorAll('li > [data-patina-theme]'),
    ];
    await expect(strips).toHaveLength(BUILT_IN_THEMES.length);
    const drawn = strips.map((strip) => colorsOf(strip));
    for (const colors of drawn) {
      await expect(colors).toHaveLength(5);
      await expect(new Set(colors).size).toBe(5);
    }
    await expect(new Set(drawn.map((colors) => colors.join())).size).toBe(
      BUILT_IN_THEMES.length,
    );
  },
};

/** A theme in each mode: the nearest `dark` class decides, as it does for any component. */
export const EachMode: Story = {
  tags: ['both-modes'],
  render: (args) => (
    <div className='flex w-60 flex-col gap-3'>
      <ThemeSwatch {...args} className='h-5' />
      <div className='dark'>
        <ThemeSwatch {...args} className='h-5' />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [light, dark] = canvasElement.querySelectorAll(
      '[data-patina-theme=nord]',
    );
    // Nord's primary color and its canvas, as themes/nord.css gives them.
    await expect(colorsOf(light).slice(0, 2)).toEqual([
      'rgb(80, 106, 140)',
      'rgb(229, 233, 240)',
    ]);
    await expect(colorsOf(dark).slice(0, 2)).toEqual([
      'rgb(136, 192, 208)',
      'rgb(46, 52, 64)',
    ]);
  },
};

/**
 * A theme that gives no chart palette and names no colors for its swatch shows the defaults, which it
 * has on a page of its own, and not those of the theme around it.
 */
export const WithoutItsOwnColors: Story = {
  tags: ['both-modes'],
  render: () => (
    <div data-patina-theme='nord' className='flex w-60 flex-col gap-3'>
      <ThemeSwatch theme='acme' className='h-5' />
      <div className='dark'>
        <ThemeSwatch theme='acme' className='h-5' />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [light, dark] = canvasElement.querySelectorAll(
      '[data-patina-theme=acme]',
    );
    // The default magenta and green, as theme.css gives them.
    await expect(colorsOf(light).slice(3)).toEqual([
      'rgb(238, 127, 172)',
      'rgb(0, 138, 23)',
    ]);
    await expect(colorsOf(dark).slice(3)).toEqual([
      'rgb(226, 77, 139)',
      'rgb(10, 172, 35)',
    ]);
  },
};

/** A theme that names some of its colors shows those first, and the defaults in the places after. */
export const NamedColors: Story = {
  render: () => (
    <div className='w-60'>
      <style>{`[data-patina-theme='acme'] {
        --patina-swatch-1: rgb(1 2 3);
        --patina-swatch-2: rgb(4 5 6);
        --patina-light-canvas-foreground: rgb(7 8 9);
        --patina-dark-canvas-foreground: rgb(7 8 9);
      }`}</style>
      <ThemeSwatch theme='acme' colorCount={3} className='h-5' />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(
      colorsOf(canvasElement.querySelector('[data-patina-theme=acme]')),
    ).toEqual(['rgb(1, 2, 3)', 'rgb(4, 5, 6)', 'rgb(7, 8, 9)']);
  },
};

/** In a container that fits its content it has a small size of its own, and it can be very thin. */
export const OwnSize: Story = {
  render: (args) => (
    <div className='flex flex-col items-start gap-4'>
      <div className='w-fit'>
        <ThemeSwatch {...args} />
      </div>
      <ThemeSwatch {...args} className='h-1 w-20' />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const sizes = [
      ...canvasElement.querySelectorAll('[data-patina-theme=nord]'),
    ].map((strip) => {
      const { width, height } = strip.getBoundingClientRect();
      return [width, height];
    });
    // Five colors of 16 by 8 pixels inside the edge, and the size its class names give.
    await expect(sizes).toEqual([
      [82, 10],
      [80, 4],
    ]);
  },
};

/** It takes the size of what holds it, each color an equal share, from one color to all ten. */
export const FillsItsContainer: Story = {
  render: (args) => (
    <div className='flex flex-col gap-4'>
      <div className='h-4 w-20'>
        <ThemeSwatch {...args} colorCount={1} />
      </div>
      <div className='h-32 w-full'>
        <ThemeSwatch {...args} colorCount={10} />
      </div>
      <div className='h-8 w-40'>
        <ThemeSwatch {...args} colorCount={50} />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const strips = [
      ...canvasElement.querySelectorAll('[data-patina-theme=nord]'),
    ];
    await expect(strips.map((strip) => strip.children.length)).toEqual([
      1, 10, 10,
    ]);
    for (const strip of strips) {
      const box = strip.getBoundingClientRect();
      const room = strip.parentElement?.getBoundingClientRect();
      await expect(box.width).toBeCloseTo(room?.width ?? 0, 0);
      await expect(box.height).toBeCloseTo(room?.height ?? 0, 0);
      const widths = [...strip.children].map(
        (color) => color.getBoundingClientRect().width,
      );
      await expect(Math.max(...widths) - Math.min(...widths)).toBeLessThan(1);
    }
  },
};
