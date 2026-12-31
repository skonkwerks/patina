import type { ReactNode } from 'react';

import Picture from './picture.js';

/**
 * What a zoomed-in picture shows: its scale (its shown size over its own size in pixels, 1 the
 * actual size), and the point of it at the room's middle, as shares of its width and height (0 at
 * its left or top edge, 1 at its right or bottom one). Given to two pictures side by side, it shows
 * each at the same scale of its own pixels, with the same point in the middle, whatever the size of
 * each room.
 *
 * A picture moved on its own (`viewKey`) shows another point: `center` and its own offset from it,
 * in `offsets`, as shares of its width and height, so it holds at every scale. The view keeps the
 * offsets through every zoom and pan, and a picture that fits has no view, so fitting the pictures
 * puts them back in line.
 */
export type ZoomablePictureView = Readonly<{
  scale: number;
  center: Readonly<{ x: number; y: number }>;
  /** How far each picture moved on its own is from `center`, by its `viewKey`. */
  offsets?: Readonly<Record<string, Readonly<{ x: number; y: number }>>>;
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
  /** The picture's own height in pixels, the full one's, with `width`. */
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
   * Called when the fitted picture (`src`) fails to load, such as to give the next smaller picture
   * the app has as `src`, which is a new picture, or to say that none could be shown.
   */
  onError?: () => void;
  /**
   * Called when the full-size picture (`fullSizeSrc`) fails to load: the fitted picture stays
   * shown, as it does until a full-size one has loaded, and the full size is not asked for again
   * for this picture, so the app says that it could not be shown.
   */
  onFullSizeError?: () => void;
  /**
   * What is drawn on the picture, such as boxes around the faces in it: inside the picture's box,
   * above both pictures, so a layer that fills it (`absolute inset-0`), with what it draws placed
   * in percentages of it, follows every zoom and pan. It is inside the room, so a drag that starts
   * on it pans the picture, unless it takes the pointer itself; a layer that only draws passes the
   * pointer through (`pointer-events-none`), and one that adds nothing to the picture's name is
   * hidden from assistive technology (`aria-hidden`). An element in it that keeps its keys for
   * itself, such as a text field, keeps them and its presses: the picture neither zooms nor pans
   * from it.
   */
  children?: ReactNode;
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
  /**
   * What a shared view calls this picture, such as the photo's id, which lets it be moved on its
   * own, to line it up with the others: zoomed in, a drag or an arrow key with Shift held moves it
   * alone, and so does every pan while `isMovedAlone`. The view holds how far it was moved
   * (`offsets`), and the pictures then pan and zoom together with it kept. A picture at its edge
   * stops there while the others go on, dragged itself or not, and is back in its place as they
   * return; a zoom at the pointer keeps every picture in line rather than such a picture's point. Another photo in
   * its place has another key, and so no offset.
   */
  viewKey?: string;
  /**
   * Whether a pan of this picture moves it alone, such as while a toggle of the app's is on: for a
   * touch screen, and for a person who does not know of Shift. It needs a `viewKey`. A zoom is
   * still every picture's.
   */
  isMovedAlone?: boolean;
  /**
   * The app's own controls for the picture, one or several, at the end of the zoom controls' bar,
   * after a pipe that sets them apart, such as an `IconToggle` that shows boxes around the faces in
   * it: icon controls of size `sm`, as the bar's own are, each with its name as its tooltip. None,
   * and no pipe, when left out or `null`. In a `Carousel` or a `MediaViewer` they stand in the
   * frame's bar with the zoom controls, outside the slide, so a context the slide gives does not
   * reach them, and each slide that gives the same ones keeps the focus on them through a turn.
   * Give pictures that share a view the same ones: they are drawn once.
   */
  actions?: ReactNode;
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
 * view, and asks for its own full size. The app is told when either picture fails to load
 * (`onError`, `onFullSizeError`), and can draw on the picture (`children`), following its zoom and
 * pan. It can add controls of its own after the zoom controls (`actions`). The app can hold its view (`view` and `onViewChange`), so that pictures shown side by side
 * zoom and pan as one. It fills the box it is given; a box with no height shows nothing. Its pan is
 * React Aria's `useMove`; its controls are `IconButton`s whose names show as tooltips. In a
 * `Carousel` or a `MediaViewer`, the frame draws them, in its bottom end corner, for the slide it
 * shows, so they stand still while the slides turn, and keep the focus on a turn to the slide
 * beside; a slide with no
 * `ZoomablePicture` has none. Pictures in one slide that share a view (the same `view` and the same
 * `onViewChange`) have one set there; ones that do not each keep their own. Outside one, a
 * `ZoomablePictureGroup` around pictures that share a view gives them one set.
 */
export const ZoomablePicture = (props: ZoomablePictureProps) => (
  <Picture {...props} />
);
