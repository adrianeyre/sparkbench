import { describe, expect, it } from 'vitest';
import { GIF_LIMITS, GifEncoder, indexPixels, lzw, palette, recordingSize } from './gif';
import { decodeGif as decode, unlzw } from './gif-decode.testing';

describe('GIF export (#111)', () => {
  it('uses a 252-colour cube padded to 256', () => {
    const p = palette();
    expect(p.length).toBe(768);
    expect([...p.slice(0, 3)]).toEqual([0, 0, 0]);
    expect([...p.slice(251 * 3, 252 * 3)]).toEqual([255, 255, 255]);
    expect([...indexPixels(new Uint8Array([255, 255, 255, 255, 0, 0, 0, 255]))]).toEqual([251, 0]);
  });

  it('LZW round-trips long, varied index streams (past the 4096-code reset)', () => {
    const indices = new Uint8Array(40_000).map((_, i) => (i * 7 + (i >> 5)) % 251);
    const blocks = [...lzw(indices)];
    // Unwrap sub-blocks.
    const data: number[] = [];
    for (let p = 0, n = blocks[p++]!; n !== 0; n = blocks[p++]!) {
      data.push(...blocks.slice(p, p + n));
      p += n;
    }
    expect(unlzw(data, 8)).toEqual([...indices]);
  });

  it('encodes frames with their delays and pixels', () => {
    const encoder = new GifEncoder(4, 2);
    const red = new Uint8Array(4 * 2 * 4).map((_, i) => (i % 4 === 0 || i % 4 === 3 ? 255 : 0));
    const white = new Uint8Array(4 * 2 * 4).fill(255);
    expect(encoder.addFrame(red, 100)).toBe(true);
    expect(encoder.addFrame(white, 250)).toBe(true);
    const gif = encoder.finish();
    expect(gif.length).toBe(encoder.size);
    expect(gif.at(-1)).toBe(0x3b);
    const decoded = decode(gif);
    expect(decoded.width).toBe(4);
    expect(decoded.height).toBe(2);
    expect(decoded.frames.map((f) => f.delay)).toEqual([10, 25]);
    expect(decoded.frames[0]!.indices).toEqual(Array(8).fill(5 * 42));
    expect(decoded.frames[1]!.indices).toEqual(Array(8).fill(251));
  });

  it('refuses a frame that would take the file past its size cap', () => {
    const noise = new Uint8Array(64 * 64 * 4).map((_, i) => (i * 2654435761) >>> 24);
    const encoder = new GifEncoder(64, 64, 12_000);
    let added = 0;
    while (encoder.addFrame(noise, 100)) added++;
    expect(added).toBeGreaterThan(0);
    expect(encoder.size).toBeLessThanOrEqual(12_000);
    expect(encoder.finish().length).toBeLessThanOrEqual(12_000);
  });

  it('documents its limits and scales frames to at most 480 px wide', () => {
    expect(GIF_LIMITS).toEqual({
      maxSeconds: 5,
      fps: 10,
      maxWidth: 480,
      maxBytes: 8 * 1024 * 1024,
    });
    expect(recordingSize(1920, 1080)).toEqual({ width: 480, height: 270 });
    expect(recordingSize(300, 201)).toEqual({ width: 300, height: 202 });
  });
});
