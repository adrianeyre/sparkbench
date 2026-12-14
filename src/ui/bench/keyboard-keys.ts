import { m } from '../../paraglide/messages.js';

/**
 * The Bench's keyboard controls, in the order they are listed: in the camera
 * toolbar's pop-up and in the Help menu's Keyboard controls dialog.
 */
export const KEYBOARD_KEYS: readonly (() => string)[] = [
  m['bench.keys.pan'],
  m['bench.keys.rotate'],
  m['bench.keys.tilt'],
  m['bench.keys.zoom'],
  m['bench.keys.place'],
  m['bench.keys.select'],
  m['bench.keys.edit'],
  m['bench.keys.wire'],
  m['bench.keys.bridge'],
  m['bench.keys.cut'],
  m['bench.keys.focus'],
  m['bench.keys.wireStart'],
  m['bench.keys.movePin'],
  m['bench.keys.feature'],
  m['bench.keys.drawer'],
  m['bench.keys.run'],
  m['bench.keys.undo'],
];
