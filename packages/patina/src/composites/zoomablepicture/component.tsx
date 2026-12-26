import Picture from './picture.js';

export type ZoomablePictureProps = {
  /** The picture as fitted to its room, such as a preview of a few thousand pixels at most. */
  src: string;
  /** What the picture shows: its alternative text, and the name of the room it scrolls in. */
  alt: string;
  /**
   * The picture's own size in pixels, the full one's: what the actual size and every scale follow.
   */
  width: number;
  height: number;
  /**
   * The full-size picture, once the app has it (up to 16,384 pixels on its long edge): shown over
   * the fitted one once it has loaded, so the picture never blanks while it arrives.
   */
  fullSizeSrc?: string;
  /**
   * Called, once, when the picture is first zoomed in past the pixels the fitted picture has: the
   * app then reads the full-size one and gives it as `fullSizeSrc`.
   */
  onFullSizeWanted?: () => void;
  /**
   * Whether the picture is the slide shown, in a carousel (`CarouselSlideState.isCurrent`): one
   * that is turned away from goes back to fitting its room, so it is fitted when it comes back.
   */
  isCurrent?: boolean;
  /** Layout only: the room's size, when it is not the slide's. */
  className?: string;
};

/**
 * A picture that fits its room and can be zoomed in, such as a photo in a `MediaViewer` slide:
 * fitted at first (never enlarged past its own size), it zooms in and out a step at a time by its
 * controls (Zoom out, its scale, Zoom in, Fit, Actual size), by the wheel with Control or Command
 * held (which is also what a trackpad's pinch gives), and by a pinch on a touch screen, keeping the
 * point under the pointer, or the middle for the controls, where it was. Zoomed in, it can be
 * dragged with the mouse or a finger in any direction, scrolled, and panned by all four arrow keys
 * while its room or one of its controls has the focus (the room a Tab stop only then, and keeping
 * the focus when it fits again), with `+`, `-`, `0` (fit) and `1` (actual size) there too;
 * meanwhile a carousel around it leaves its arrow keys and its drag alone, and turns again once the
 * picture fits. Past the pixels of the fitted picture (`src`), it asks the app for the full-size
 * one (`onFullSizeWanted`), and shows it over the fitted one once it has loaded (`fullSizeSrc`). A
 * new picture (`src`), or one shown again after another, starts fitted, and asks for its own full
 * size. It fills the box it is given; a box with no height shows nothing. Its pan is React Aria's
 * `useMove`; its controls are `IconButton`s whose names show as tooltips.
 */
export const ZoomablePicture = (props: ZoomablePictureProps) => (
  <Picture {...props} />
);
