/** A picture of the examples' set: drawn for this site, in shapes that differ, so the bars show. */
export type Picture = Readonly<{
  id: string;
  title: string;
  /** The longer text the viewer shows under the caption. */
  details: string;
  /** Its address under the site's own `public/media/`. */
  src: string;
  /** Its size in pixels, as words. */
  size: string;
  kind: 'Photo' | 'Illustration';
}>;

export const pictures: readonly Picture[] = [
  {
    id: 'dawn',
    title: 'Dawn over the ridge',
    details: 'The first light over the eastern ridge, before the valley wakes.',
    src: '/media/dawn.svg',
    size: '800 × 600',
    kind: 'Photo',
  },
  {
    id: 'harbor',
    title: 'Harbor at noon',
    details:
      'Two sailboats leave the harbor under the lighthouse. The tide turns an hour later.',
    src: '/media/harbor.svg',
    size: '1600 × 900',
    kind: 'Photo',
  },
  {
    id: 'forest',
    title: 'Forest path',
    details: 'A path of pale stone through the pines, taken from the bridge.',
    src: '/media/forest.svg',
    size: '600 × 800',
    kind: 'Illustration',
  },
  {
    id: 'dunes',
    title: 'Dunes',
    details: 'Three ridges of sand at the end of the afternoon.',
    src: '/media/dunes.svg',
    size: '800 × 800',
    kind: 'Illustration',
  },
  {
    id: 'night',
    title: 'City at night',
    details:
      'The towers of the old town after dark, with a few windows still lit.',
    src: '/media/night.svg',
    size: '1600 × 900',
    kind: 'Photo',
  },
  {
    id: 'meadow',
    title: 'Meadow',
    details: 'Wildflowers on the slope below the farm, in early summer.',
    src: '/media/meadow.svg',
    size: '800 × 600',
    kind: 'Illustration',
  },
];

/** The words every carousel and viewer on the page gives. */
export const carouselText = {
  'aria-roledescription': 'carousel',
  slideRoleDescription: 'slide',
  positionText: (position: number, count: number) =>
    `${String(position)} of ${String(count)}`,
  previousLabel: 'Previous',
  nextLabel: 'Next',
  previousDisabledReason: 'This is the first picture',
  nextDisabledReason: 'This is the last picture',
} as const;
