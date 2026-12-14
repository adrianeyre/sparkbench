import { pictureStimulus, type PixelFormat } from '../../model/definitions/stimulus-picture';
import { arg, fn, module, osError, type PythonHost } from './modules';
import { arity, asInt } from './operations';
import { raise, type PyModule, type Value } from './values';

/**
 * The ESP32-CAM's `camera` module (#279), as the MicroPython camera driver
 * for the ESP32 (esp32-camera) has it: `init(0, format=, framesize=)`,
 * `capture()`, `framesize`, `pixformat`, `deinit`, and the settings calls
 * (`flip`, `mirror`, `quality`, `brightness` …), which change nothing here.
 *
 * The camera sees the board's picture Stimulus (ADR-0114): `capture()`
 * renders it at the frame size, one byte a pixel in `GRAYSCALE`, two in
 * `RGB565` (big-endian, as the OV2640 sends them), or as a JPEG: the JPEG
 * markers round a body whose length grows with the detail in the picture,
 * as a real encoder's does, so a Program can send it or measure it, but not
 * decode it.
 */

/** Frame sizes, by the driver's constant names: [width, height]. */
export const FRAME_SIZES: Readonly<Record<string, readonly [number, number]>> = {
  FRAME_96X96: [96, 96],
  FRAME_QQVGA: [160, 120],
  FRAME_QCIF: [176, 144],
  FRAME_HQVGA: [240, 176],
  FRAME_240X240: [240, 240],
  FRAME_QVGA: [320, 240],
  FRAME_CIF: [400, 296],
  FRAME_VGA: [640, 480],
};
const SIZE_NAMES = Object.keys(FRAME_SIZES);

/** Pixel formats, by the driver's constant values. */
const FORMATS = { JPEG: 0, YUV422: 1, GRAYSCALE: 2, RGB565: 3 } as const;

export function cameraModule(host: PythonHost): PyModule {
  let ready = false;
  let format: number = FORMATS.JPEG;
  let size = SIZE_NAMES.indexOf('FRAME_QVGA');

  const sizeOf = (v: Value | undefined): number => {
    const n = Number(asInt(v ?? BigInt(size), 'framesize'));
    if (!(n >= 0 && n < SIZE_NAMES.length))
      raise('ValueError', 'invalid frame size', 'pyValue', { name: 'framesize' });
    return n;
  };
  const formatOf = (v: Value | undefined): number => {
    const n = Number(asInt(v ?? BigInt(format), 'format'));
    if (!Object.values(FORMATS).includes(n as 0))
      raise('ValueError', 'invalid pixel format', 'pyValue', { name: 'format' });
    return n;
  };
  const ignored = (name: string) => fn(name, () => null);

  return module('camera', {
    init: fn('init', (a) => {
      format = formatOf(arg(a, 1, 'format'));
      size = sizeOf(a.keywords.get('framesize'));
      ready = true;
      return true;
    }),
    deinit: fn('deinit', () => {
      ready = false;
      return null;
    }),
    framesize: fn('framesize', (a) => {
      size = sizeOf(arity('framesize', a, 1)[0]);
      return null;
    }),
    pixformat: fn('pixformat', (a) => {
      format = formatOf(arity('pixformat', a, 1)[0]);
      return null;
    }),
    capture: fn('capture', () => {
      if (!ready) return osError(19, 'ENODEV');
      const [w, h] = FRAME_SIZES[SIZE_NAMES[size]!]!;
      const picture = pictureStimulus(
        host.stimulus ? { picture: host.stimulus('picture') ?? 0 } : undefined,
      );
      if (format === FORMATS.JPEG) return bytes(jpegOf(picture.render(32, 24), w * h));
      // YUV422 is two bytes a pixel too; here it carries the greyscale and a neutral colour.
      const pixelFormat: PixelFormat = format === FORMATS.GRAYSCALE ? 'grayscale' : 'rgb565';
      const frame = picture.render(w, h, pixelFormat);
      if (format === FORMATS.YUV422) {
        const grey = picture.render(w, h, 'grayscale');
        return bytes(Array.from(grey, (y) => [y, 128]).flat());
      }
      return bytes(Array.from(frame));
    }),
    ...Object.fromEntries(
      [
        'flip',
        'mirror',
        'quality',
        'brightness',
        'contrast',
        'saturation',
        'speffect',
        'whitebalance',
      ].map((name) => [name, ignored(name)]),
    ),
    ...Object.fromEntries(Object.entries(FORMATS).map(([k, v]) => [k, BigInt(v)])),
    ...Object.fromEntries(SIZE_NAMES.map((k, i) => [k, BigInt(i)])),
    DRAM: 1n,
    PSRAM: 2n,
  });

  function bytes(values: ArrayLike<number>): Value {
    let data = '';
    const all = Array.from(values);
    // In chunks: a whole VGA frame is too many arguments for one call.
    for (let i = 0; i < all.length; i += 8192)
      data += String.fromCharCode(...all.slice(i, i + 8192));
    return { kind: 'bytes', data };
  }

  /**
   * A stand-in JPEG: SOI and APP0 markers, a body as long as a real one at
   * this size (about a tenth of a byte a pixel, more where the picture has
   * detail), and EOI. Its bytes come from the picture, so the same picture
   * gives the same JPEG.
   */
  function jpegOf(thumb: Uint8Array, pixels: number): number[] {
    let detail = 0;
    for (let i = 1; i < thumb.length; i++) detail += Math.abs(thumb[i]! - thumb[i - 1]!);
    const length = Math.round(pixels * (0.05 + Math.min(0.15, detail / thumb.length / 400)));
    const out = [0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00];
    for (let i = 0; i < length; i++) {
      const b = thumb[i % thumb.length]! ^ (i & 0xff);
      // A real body never has 0xFF without a stuffed 0x00 after it: keep clear of markers.
      out.push(b === 0xff ? 0xfe : b);
    }
    out.push(0xff, 0xd9);
    return out;
  }
}
