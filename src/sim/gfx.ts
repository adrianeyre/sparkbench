/**
 * Drawing for the screen libraries (#173, #229–#233): the common GFX
 * library's pixels, lines, rectangles, circles, triangles, bitmaps and text
 * in a 5×7 font on a 6×8 grid (scaled by the text size), with rotation, and
 * MicroPython's `framebuf` extras (ellipse, polygon, scroll, blit). One
 * drawing class (`Gfx`) works on any pixel store:
 *
 * - `FrameBuffer`: monochrome as an SSD1306 holds it, one byte per column of
 *   8 rows ("pages"), least significant bit at the top, so
 *   `bytes[x + (y >> 3) × width]` holds pixel (x, y) in bit `y & 7`.
 * - `ColorBuffer`: RGB565, one 16-bit value a pixel, row by row.
 * - `ByteFrameBuffer`: MicroPython's `framebuf` formats over a Program's own
 *   bytes (MONO_VLSB, MONO_HLSB, MONO_HMSB, RGB565, GS8).
 */

/** Colours as the library numbers them. */
export const GFX_BLACK = 0;
export const GFX_WHITE = 1;
export const GFX_INVERSE = 2;

/**
 * The classic 5×7 ASCII font, characters 32–126: five column bytes each,
 * least significant bit at the top.
 */
const FONT_5X7 = [
  0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x5f, 0x00, 0x00, 0x00, 0x07, 0x00, 0x07, 0x00, 0x14,
  0x7f, 0x14, 0x7f, 0x14, 0x24, 0x2a, 0x7f, 0x2a, 0x12, 0x23, 0x13, 0x08, 0x64, 0x62, 0x36, 0x49,
  0x55, 0x22, 0x50, 0x00, 0x05, 0x03, 0x00, 0x00, 0x00, 0x1c, 0x22, 0x41, 0x00, 0x00, 0x41, 0x22,
  0x1c, 0x00, 0x14, 0x08, 0x3e, 0x08, 0x14, 0x08, 0x08, 0x3e, 0x08, 0x08, 0x00, 0x50, 0x30, 0x00,
  0x00, 0x08, 0x08, 0x08, 0x08, 0x08, 0x00, 0x60, 0x60, 0x00, 0x00, 0x20, 0x10, 0x08, 0x04, 0x02,
  0x3e, 0x51, 0x49, 0x45, 0x3e, 0x00, 0x42, 0x7f, 0x40, 0x00, 0x42, 0x61, 0x51, 0x49, 0x46, 0x21,
  0x41, 0x45, 0x4b, 0x31, 0x18, 0x14, 0x12, 0x7f, 0x10, 0x27, 0x45, 0x45, 0x45, 0x39, 0x3c, 0x4a,
  0x49, 0x49, 0x30, 0x01, 0x71, 0x09, 0x05, 0x03, 0x36, 0x49, 0x49, 0x49, 0x36, 0x06, 0x49, 0x49,
  0x29, 0x1e, 0x00, 0x36, 0x36, 0x00, 0x00, 0x00, 0x56, 0x36, 0x00, 0x00, 0x08, 0x14, 0x22, 0x41,
  0x00, 0x14, 0x14, 0x14, 0x14, 0x14, 0x00, 0x41, 0x22, 0x14, 0x08, 0x02, 0x01, 0x51, 0x09, 0x06,
  0x32, 0x49, 0x79, 0x41, 0x3e, 0x7e, 0x11, 0x11, 0x11, 0x7e, 0x7f, 0x49, 0x49, 0x49, 0x36, 0x3e,
  0x41, 0x41, 0x41, 0x22, 0x7f, 0x41, 0x41, 0x22, 0x1c, 0x7f, 0x49, 0x49, 0x49, 0x41, 0x7f, 0x09,
  0x09, 0x09, 0x01, 0x3e, 0x41, 0x49, 0x49, 0x7a, 0x7f, 0x08, 0x08, 0x08, 0x7f, 0x00, 0x41, 0x7f,
  0x41, 0x00, 0x20, 0x40, 0x41, 0x3f, 0x01, 0x7f, 0x08, 0x14, 0x22, 0x41, 0x7f, 0x40, 0x40, 0x40,
  0x40, 0x7f, 0x02, 0x0c, 0x02, 0x7f, 0x7f, 0x04, 0x08, 0x10, 0x7f, 0x3e, 0x41, 0x41, 0x41, 0x3e,
  0x7f, 0x09, 0x09, 0x09, 0x06, 0x3e, 0x41, 0x51, 0x21, 0x5e, 0x7f, 0x09, 0x19, 0x29, 0x46, 0x46,
  0x49, 0x49, 0x49, 0x31, 0x01, 0x01, 0x7f, 0x01, 0x01, 0x3f, 0x40, 0x40, 0x40, 0x3f, 0x1f, 0x20,
  0x40, 0x20, 0x1f, 0x3f, 0x40, 0x38, 0x40, 0x3f, 0x63, 0x14, 0x08, 0x14, 0x63, 0x07, 0x08, 0x70,
  0x08, 0x07, 0x61, 0x51, 0x49, 0x45, 0x43, 0x00, 0x7f, 0x41, 0x41, 0x00, 0x02, 0x04, 0x08, 0x10,
  0x20, 0x00, 0x41, 0x41, 0x7f, 0x00, 0x04, 0x02, 0x01, 0x02, 0x04, 0x40, 0x40, 0x40, 0x40, 0x40,
  0x00, 0x01, 0x02, 0x04, 0x00, 0x20, 0x54, 0x54, 0x54, 0x78, 0x7f, 0x48, 0x44, 0x44, 0x38, 0x38,
  0x44, 0x44, 0x44, 0x20, 0x38, 0x44, 0x44, 0x48, 0x7f, 0x38, 0x54, 0x54, 0x54, 0x18, 0x08, 0x7e,
  0x09, 0x01, 0x02, 0x0c, 0x52, 0x52, 0x52, 0x3e, 0x7f, 0x08, 0x04, 0x04, 0x78, 0x00, 0x44, 0x7d,
  0x40, 0x00, 0x20, 0x40, 0x44, 0x3d, 0x00, 0x7f, 0x10, 0x28, 0x44, 0x00, 0x00, 0x41, 0x7f, 0x40,
  0x00, 0x7c, 0x04, 0x18, 0x04, 0x78, 0x7c, 0x08, 0x04, 0x04, 0x78, 0x38, 0x44, 0x44, 0x44, 0x38,
  0x7c, 0x14, 0x14, 0x14, 0x08, 0x08, 0x14, 0x14, 0x18, 0x7c, 0x7c, 0x08, 0x04, 0x04, 0x08, 0x48,
  0x54, 0x54, 0x54, 0x20, 0x04, 0x3f, 0x44, 0x40, 0x20, 0x3c, 0x40, 0x40, 0x20, 0x7c, 0x1c, 0x20,
  0x40, 0x20, 0x1c, 0x3c, 0x40, 0x30, 0x40, 0x3c, 0x44, 0x28, 0x10, 0x28, 0x44, 0x0c, 0x50, 0x50,
  0x50, 0x3c, 0x44, 0x64, 0x54, 0x4c, 0x44, 0x00, 0x08, 0x36, 0x41, 0x00, 0x00, 0x00, 0x7f, 0x00,
  0x00, 0x00, 0x41, 0x36, 0x08, 0x00, 0x08, 0x04, 0x08, 0x10, 0x08,
];

/** The font's columns for a character; anything outside 32–126 draws as a blank box. */
export function glyphColumns(code: number): readonly number[] {
  return glyph(code);
}

function glyph(code: number): readonly number[] {
  if (code < 32 || code > 126) return [0x7f, 0x41, 0x41, 0x41, 0x7f];
  const i = (code - 32) * 5;
  return FONT_5X7.slice(i, i + 5);
}

/**
 * The drawing, on any pixel store. Coordinates are rotated (`rotation` 0–3,
 * a quarter turn clockwise each, as `setRotation` does) before `plot`.
 */
export abstract class Gfx {
  cursorX = 0;
  cursorY = 0;
  textSize = 1;
  textColor = GFX_WHITE;
  /** The text background, or null for transparent (the library's default). */
  textBackground: number | null = null;
  wrap = true;
  rotation = 0;
  /** How far each character moves the cursor (6 in the GFX library, 8 in MicroPython). */
  charAdvance = 6;

  constructor(
    readonly rawWidth: number,
    readonly rawHeight: number,
  ) {}

  get width(): number {
    return this.rotation & 1 ? this.rawHeight : this.rawWidth;
  }

  get height(): number {
    return this.rotation & 1 ? this.rawWidth : this.rawHeight;
  }

  /** Sets a pixel in the store's own (unrotated) coordinates, which are in range. */
  protected abstract plot(x: number, y: number, color: number): void;
  /** A pixel's colour in the store's own coordinates. */
  protected abstract read(x: number, y: number): number;
  /** Every pixel one colour. */
  abstract fill(color: number): void;

  /** Rotated coordinates → the store's, as the GFX library turns them. */
  toRaw(x: number, y: number): [number, number] {
    switch (this.rotation & 3) {
      case 1:
        return [this.rawWidth - 1 - y, x];
      case 2:
        return [this.rawWidth - 1 - x, this.rawHeight - 1 - y];
      case 3:
        return [y, this.rawHeight - 1 - x];
      default:
        return [x, y];
    }
  }

  /** The store's coordinates → rotated ones. */
  fromRaw(x: number, y: number): [number, number] {
    switch (this.rotation & 3) {
      case 1:
        return [y, this.rawWidth - 1 - x];
      case 2:
        return [this.rawWidth - 1 - x, this.rawHeight - 1 - y];
      case 3:
        return [this.rawHeight - 1 - y, x];
      default:
        return [x, y];
    }
  }

  clear(): void {
    this.fill(0);
  }

  drawPixel(x: number, y: number, color: number): void {
    x = Math.trunc(x);
    y = Math.trunc(y);
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return;
    const [rx, ry] = this.toRaw(x, y);
    this.plot(rx, ry, color);
  }

  /** A pixel's colour (0 outside). */
  getPixel(x: number, y: number): number {
    x = Math.trunc(x);
    y = Math.trunc(y);
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return 0;
    const [rx, ry] = this.toRaw(x, y);
    return this.read(rx, ry);
  }

  /** Bresenham's line, both ends included. */
  drawLine(x0: number, y0: number, x1: number, y1: number, color: number): void {
    x0 = Math.trunc(x0);
    y0 = Math.trunc(y0);
    x1 = Math.trunc(x1);
    y1 = Math.trunc(y1);
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    let x = x0;
    let y = y0;
    // A line can't have more points than its longer side: never loop for ever.
    for (let n = 0; n <= Math.max(dx, -dy) + 1; n++) {
      this.drawPixel(x, y, color);
      if (x === x1 && y === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        x += sx;
      }
      if (e2 <= dx) {
        err += dx;
        y += sy;
      }
    }
  }

  fillRect(x: number, y: number, w: number, h: number, color: number): void {
    const x0 = Math.max(0, Math.trunc(x));
    const y0 = Math.max(0, Math.trunc(y));
    const x1 = Math.min(this.width, Math.trunc(x + w));
    const y1 = Math.min(this.height, Math.trunc(y + h));
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) this.drawPixel(i, j, color);
  }

  drawRect(x: number, y: number, w: number, h: number, color: number): void {
    if (w <= 0 || h <= 0) return;
    this.drawLine(x, y, x + w - 1, y, color);
    this.drawLine(x, y + h - 1, x + w - 1, y + h - 1, color);
    if (h > 2) {
      this.drawLine(x, y + 1, x, y + h - 2, color);
      this.drawLine(x + w - 1, y + 1, x + w - 1, y + h - 2, color);
    }
  }

  /** The midpoint circle; filled, it draws each row once. Each pixel is drawn once, so INVERSE works. */
  circle(cx: number, cy: number, r: number, color: number, filled: boolean): void {
    this.ellipse(cx, cy, r, r, color, filled);
  }

  /**
   * An ellipse (MicroPython's `framebuf.ellipse`, and the GFX circles): each
   * pixel drawn once. `quadrants` picks quarters (bit 0 top right, then
   * anticlockwise), as MicroPython's mask does.
   */
  ellipse(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    color: number,
    filled: boolean,
    quadrants = 0xf,
  ): void {
    cx = Math.trunc(cx);
    cy = Math.trunc(cy);
    rx = Math.trunc(rx);
    ry = Math.trunc(ry);
    if (rx < 0 || ry < 0) return;
    const points = new Set<string>();
    const add = (px: number, py: number) => {
      const q = px >= 0 && py <= 0 ? 1 : px < 0 && py <= 0 ? 2 : px < 0 ? 4 : 8;
      if (quadrants & q) points.add(`${cx + px},${cy + py}`);
    };
    if (rx === ry) {
      let x = rx;
      let y = 0;
      let err = 1 - rx;
      while (x >= y) {
        for (const [px, py] of [
          [x, y],
          [y, x],
          [-y, x],
          [-x, y],
          [-x, -y],
          [-y, -x],
          [y, -x],
          [x, -y],
        ] as const)
          add(px, py);
        y++;
        if (err < 0) err += 2 * y + 1;
        else {
          x--;
          err += 2 * (y - x) + 1;
        }
      }
    } else {
      // Step along the longer axis in both directions so the outline has no gaps.
      for (let x = -rx; x <= rx; x++) {
        const y = Math.round(ry * Math.sqrt(Math.max(0, 1 - (x * x) / (rx * rx || 1))));
        add(x, y);
        add(x, -y);
      }
      for (let y = -ry; y <= ry; y++) {
        const x = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry || 1))));
        add(x, y);
        add(-x, y);
      }
    }
    const xy = [...points].map((p) => p.split(',').map(Number) as [number, number]);
    if (!filled) {
      for (const [px, py] of xy) this.drawPixel(px, py, color);
      return;
    }
    const rows = new Map<number, [number, number]>();
    for (const [px, py] of xy) {
      const row = rows.get(py);
      rows.set(py, row ? [Math.min(row[0], px), Math.max(row[1], px)] : [px, px]);
    }
    for (const [py, [a, b]] of rows) for (let px = a; px <= b; px++) this.drawPixel(px, py, color);
  }

  drawRoundRect(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    color: number,
    filled = false,
  ): void {
    r = Math.max(0, Math.min(Math.trunc(r), Math.floor(Math.min(w, h) / 2)));
    if (filled) {
      this.fillRect(x + r, y, w - 2 * r, h, color);
      this.fillRect(x, y + r, r, h - 2 * r, color);
      this.fillRect(x + w - r, y + r, r, h - 2 * r, color);
    } else {
      this.drawLine(x + r, y, x + w - r - 1, y, color);
      this.drawLine(x + r, y + h - 1, x + w - r - 1, y + h - 1, color);
      this.drawLine(x, y + r, x, y + h - r - 1, color);
      this.drawLine(x + w - 1, y + r, x + w - 1, y + h - r - 1, color);
    }
    if (r === 0) return;
    // The four corners: a quarter of a circle each.
    this.ellipse(x + w - r - 1, y + r, r, r, color, filled, 1);
    this.ellipse(x + r, y + r, r, r, color, filled, 2);
    this.ellipse(x + r, y + h - r - 1, r, r, color, filled, 4);
    this.ellipse(x + w - r - 1, y + h - r - 1, r, r, color, filled, 8);
  }

  /** A polygon through `points` (x, y pairs) offset by (x, y), as MicroPython's `poly`. */
  poly(x: number, y: number, points: readonly number[], color: number, filled: boolean): void {
    const n = Math.floor(points.length / 2);
    if (n === 0) return;
    const px = (i: number) => x + points[2 * (i % n)]!;
    const py = (i: number) => y + points[2 * (i % n) + 1]!;
    if (!filled) {
      for (let i = 0; i < n; i++) this.drawLine(px(i), py(i), px(i + 1), py(i + 1), color);
      return;
    }
    let top = Infinity;
    let bottom = -Infinity;
    for (let i = 0; i < n; i++) {
      top = Math.min(top, py(i));
      bottom = Math.max(bottom, py(i));
    }
    // Even–odd scanlines through each row's pixel centres.
    for (let row = Math.trunc(top); row <= bottom; row++) {
      const cuts: number[] = [];
      for (let i = 0; i < n; i++) {
        const [ax, ay, bx, by] = [px(i), py(i), px(i + 1), py(i + 1)];
        if ((ay <= row && by > row) || (by <= row && ay > row))
          cuts.push(ax + ((row - ay) * (bx - ax)) / (by - ay));
      }
      cuts.sort((a, b) => a - b);
      for (let k = 0; k + 1 < cuts.length; k += 2)
        for (let c = Math.round(cuts[k]!); c <= Math.round(cuts[k + 1]!); c++)
          this.drawPixel(c, row, color);
    }
    for (let i = 0; i < n; i++) this.drawLine(px(i), py(i), px(i + 1), py(i + 1), color);
  }

  triangle(
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: number,
    filled: boolean,
  ): void {
    this.poly(0, 0, [x0, y0, x1, y1, x2, y2], color, filled);
  }

  /**
   * A one-bit bitmap (`drawBitmap`): rows of `ceil(w / 8)` bytes, the left
   * pixel in the top bit. Set bits in `color`, clear ones in `background` (or left).
   */
  drawBitmap(
    x: number,
    y: number,
    bits: ArrayLike<number>,
    w: number,
    h: number,
    color: number,
    background: number | null = null,
  ): void {
    const stride = Math.ceil(w / 8);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const on = ((bits[j * stride + (i >> 3)] ?? 0) >> (7 - (i & 7))) & 1;
        if (on) this.drawPixel(x + i, y + j, color);
        else if (background !== null) this.drawPixel(x + i, y + j, background);
      }
  }

  /** A colour bitmap (`drawRGBBitmap`): one colour a pixel, row by row. */
  drawRGBBitmap(x: number, y: number, colors: ArrayLike<number>, w: number, h: number): void {
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) this.drawPixel(x + i, y + j, colors[j * w + i] ?? 0);
  }

  /**
   * Copies pixels from another drawing (MicroPython's `blit`), skipping those
   * equal to `key` (−1: none), and mapping through `palette` if given.
   */
  blit(source: Gfx, x: number, y: number, key = -1, palette?: Gfx): void {
    for (let j = 0; j < source.height; j++)
      for (let i = 0; i < source.width; i++) {
        let c = source.getPixel(i, j);
        if (c === key) continue;
        if (palette) c = palette.getPixel(c, 0);
        this.drawPixel(x + i, y + j, c);
      }
  }

  /** Moves the picture by (dx, dy) (MicroPython's `scroll`); what is uncovered keeps its old pixels. */
  scroll(dx: number, dy: number): void {
    const w = this.width;
    const h = this.height;
    const copy = Array.from({ length: w * h }, (_, i) => this.getPixel(i % w, Math.floor(i / w)));
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const sx = x - dx;
        const sy = y - dy;
        if (sx >= 0 && sy >= 0 && sx < w && sy < h) this.drawPixel(x, y, copy[sy * w + sx]!);
      }
  }

  /** One character at the cursor, moving it on (a new line wraps or `\n`). */
  writeChar(code: number): void {
    const s = Math.max(1, this.textSize);
    if (code === 10) {
      this.cursorX = 0;
      this.cursorY += 8 * s;
      return;
    }
    if (code === 13) return;
    if (this.wrap && this.cursorX + this.charAdvance * s > this.width) {
      this.cursorX = 0;
      this.cursorY += 8 * s;
    }
    this.drawChar(this.cursorX, this.cursorY, code, this.textColor, this.textBackground, s);
    this.cursorX += this.charAdvance * s;
  }

  /** One character with its top-left at (x, y). */
  drawChar(
    x: number,
    y: number,
    code: number,
    color: number,
    background: number | null,
    size = 1,
  ): void {
    const columns = glyph(code);
    const s = Math.max(1, size);
    for (let col = 0; col < 6; col++) {
      const bits = columns[col] ?? 0;
      for (let row = 0; row < 8; row++) {
        const on = ((bits >> row) & 1) === 1;
        const c = on ? color : background;
        if (c === null) continue;
        if (s === 1) this.drawPixel(x + col, y + row, c);
        else this.fillRect(x + col * s, y + row * s, s, s, c);
      }
    }
  }

  print(text: string): void {
    for (let i = 0; i < text.length; i++) this.writeChar(text.charCodeAt(i) & 0xff);
  }

  /** MicroPython's `text(s, x, y, c)`: 8 pixels a character, no wrapping, transparent. */
  text(text: string, x: number, y: number, color: number): void {
    for (let i = 0; i < text.length; i++)
      this.drawChar(x + 8 * i, y, text.charCodeAt(i) & 0xff, color, null);
  }
}

/** A monochrome buffer in SSD1306 page layout. Colours: 0 black, 1 white, 2 inverse. */
export class FrameBuffer extends Gfx {
  readonly bytes: Uint8Array;

  constructor(width: number, height: number) {
    super(width, height);
    this.bytes = new Uint8Array((width * height) / 8);
  }

  protected plot(x: number, y: number, color: number): void {
    const i = x + (y >> 3) * this.rawWidth;
    const bit = 1 << (y & 7);
    if (color === GFX_INVERSE) this.bytes[i]! ^= bit;
    else if (color) this.bytes[i]! |= bit;
    else this.bytes[i]! &= ~bit;
  }

  protected read(x: number, y: number): number {
    return (this.bytes[x + (y >> 3) * this.rawWidth]! >> (y & 7)) & 1;
  }

  fill(color: number): void {
    if (color === GFX_INVERSE) for (let i = 0; i < this.bytes.length; i++) this.bytes[i]! ^= 0xff;
    else this.bytes.fill(color ? 0xff : 0);
  }

  /** Whether a pixel (unrotated) is lit. */
  pixel(x: number, y: number): boolean {
    if (x < 0 || y < 0 || x >= this.rawWidth || y >= this.rawHeight) return false;
    return this.read(x, y) === 1;
  }

  /** Lit pixels (tests, and the "not blank" Step check). */
  litPixels(): number {
    let n = 0;
    for (const b of this.bytes) for (let v = b; v !== 0; v &= v - 1) n++;
    return n;
  }
}

/** An RGB565 buffer, row by row. `GFX_INVERSE` isn't a colour here: every value is one. */
export class ColorBuffer extends Gfx {
  readonly pixels: Uint16Array;

  constructor(width: number, height: number) {
    super(width, height);
    this.pixels = new Uint16Array(width * height);
  }

  protected plot(x: number, y: number, color: number): void {
    this.pixels[y * this.rawWidth + x] = color & 0xffff;
  }

  protected read(x: number, y: number): number {
    return this.pixels[y * this.rawWidth + x]!;
  }

  fill(color: number): void {
    this.pixels.fill(color & 0xffff);
  }
}

/** MicroPython's `framebuf` formats. */
export const FRAMEBUF = {
  MONO_VLSB: 0,
  RGB565: 1,
  GS4_HMSB: 2,
  MONO_HLSB: 3,
  MONO_HMSB: 4,
  GS2_HMSB: 5,
  GS8: 6,
} as const;

/** Somewhere a `framebuf` keeps its bytes: a Program's `bytearray`. */
export interface ByteStore {
  readonly length: number;
  get(index: number): number;
  set(index: number, value: number): void;
}

/** The bytes a `framebuf` of this format and size needs. */
export function framebufSize(
  format: number,
  width: number,
  height: number,
  stride = width,
): number {
  switch (format) {
    case FRAMEBUF.MONO_VLSB:
      return stride * Math.ceil(height / 8);
    case FRAMEBUF.MONO_HLSB:
    case FRAMEBUF.MONO_HMSB:
      return Math.ceil(stride / 8) * height;
    case FRAMEBUF.RGB565:
      return stride * height * 2;
    case FRAMEBUF.GS4_HMSB:
      return Math.ceil(stride / 2) * height;
    case FRAMEBUF.GS2_HMSB:
      return Math.ceil(stride / 4) * height;
    default:
      return stride * height;
  }
}

/**
 * MicroPython's `framebuf.FrameBuffer` over a Program's bytes. RGB565 holds
 * each pixel little-endian, as MicroPython does.
 */
export class ByteFrameBuffer extends Gfx {
  constructor(
    readonly store: ByteStore,
    width: number,
    height: number,
    readonly format: number,
    readonly stride = width,
  ) {
    super(width, height);
    this.charAdvance = 8;
    this.wrap = false;
  }

  protected plot(x: number, y: number, color: number): void {
    const s = this.store;
    const st = this.stride;
    switch (this.format) {
      case FRAMEBUF.MONO_VLSB: {
        const i = x + (y >> 3) * st;
        const bit = 1 << (y & 7);
        s.set(i, color ? s.get(i) | bit : s.get(i) & ~bit);
        return;
      }
      case FRAMEBUF.MONO_HLSB:
      case FRAMEBUF.MONO_HMSB: {
        const i = (x >> 3) + y * Math.ceil(st / 8);
        const bit = this.format === FRAMEBUF.MONO_HLSB ? 0x80 >> (x & 7) : 1 << (x & 7);
        s.set(i, color ? s.get(i) | bit : s.get(i) & ~bit);
        return;
      }
      case FRAMEBUF.RGB565: {
        const i = 2 * (y * st + x);
        s.set(i, color & 0xff);
        s.set(i + 1, (color >> 8) & 0xff);
        return;
      }
      default: {
        s.set(y * st + x, color & 0xff);
      }
    }
  }

  protected read(x: number, y: number): number {
    const s = this.store;
    const st = this.stride;
    switch (this.format) {
      case FRAMEBUF.MONO_VLSB:
        return (s.get(x + (y >> 3) * st) >> (y & 7)) & 1;
      case FRAMEBUF.MONO_HLSB:
        return (s.get((x >> 3) + y * Math.ceil(st / 8)) >> (7 - (x & 7))) & 1;
      case FRAMEBUF.MONO_HMSB:
        return (s.get((x >> 3) + y * Math.ceil(st / 8)) >> (x & 7)) & 1;
      case FRAMEBUF.RGB565: {
        const i = 2 * (y * st + x);
        return s.get(i) | (s.get(i + 1) << 8);
      }
      default:
        return s.get(y * st + x);
    }
  }

  fill(color: number): void {
    for (let y = 0; y < this.rawHeight; y++)
      for (let x = 0; x < this.rawWidth; x++) this.plot(x, y, color);
  }
}
