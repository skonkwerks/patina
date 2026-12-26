import Picture from './picture.js';

/**
 * What a zoomed-in picture shows: its scale (its shown size over its own size in pixels, 1 the
 * actual size), and the point of it at the room's middle, as shares of its width and height (0 at
 * its left or top edge, 1 at its right or bottom one). Given to two pictures side by side, it shows
 * each at the same scale of its own pixels, with the same point in the middle, whatever the size of
 * each room.
 */
export type ZoomablePictureView = Readonly<{
  scale: number;
  center: Readonly<{ x: number; y: number }>;
}>;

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
   * that is turned away from goes back to fitting its room, so it is fitted when it comes back. A
   * view the app holds (`view`) is the app's to change.
   */
  isCurrent?: boolean;
  /**
   * The view, held by the app, such as for two pictures shown side by side that zoom and pan as
   * one, given the same view and the same `onViewChange`: `null` while the picture fits its room.
   * A scale is kept between the picture's fitted one and the largest, so a view zoomed in less
   * than a picture's fit shows it fitted. Left out, the picture holds its own view.
   */
  view?: ZoomablePictureView | null;
  /**
   * Called with the view a person asks for, by a zoom or a pan, or with `null` when they ask for
   * the picture to fit. A view the app holds changes only when the app gives the new one; give it
   * back as it came, since one with its scale rounded is drawn as a new view, and a drag on the
   * picture then falls behind the pointer.
   */
  onViewChange?: (view: ZoomablePictureView | null) => void;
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
 * new picture (`src`), or one shown again after another, starts fitted, unless the app holds its
 * view, and asks for its own full size. The app can hold its view (`view` and `onViewChange`), so
 * that pictures shown side by side zoom and pan as one. It fills the box it is given; a box with no
 * height shows nothing. Its pan is React Aria's `useMove`; its controls are `IconButton`s whose
 * names show as tooltips.
 */
export const ZoomablePicture = (props: ZoomablePictureProps) => (
  <Picture {...props} />
);
