/**
 * Test support only (#111): decodes the GIFs that `GifEncoder` writes, so unit
 * and end-to-end tests can check what is in each frame. Not used by the app.
 */

/** A minimal GIF decoder (LZW + sub-blocks) for this encoder's files, which always have a 256-colour global palette. */
export function decodeGif(gif: Uint8Array) {
  const text = (a: number, n: number) => String.fromCharCode(...gif.slice(a, a + n));
  if (text(0, 6) !== 'GIF89a') throw new Error('Not a GIF89a file');
  const width = gif[6]! | (gif[7]! << 8);
  const height = gif[8]! | (gif[9]! << 8);
  let p = 13 + 256 * 3;
  const frames: { delay: number; indices: number[] }[] = [];
  let delay = 0;
  const subBlocks = () => {
    const out: number[] = [];
    for (let n = gif[p++]!; n !== 0; n = gif[p++]!) {
      out.push(...gif.slice(p, p + n));
      p += n;
    }
    return out;
  };
  while (gif[p] !== 0x3b) {
    const kind = gif[p++];
    if (kind === 0x21) {
      const label = gif[p++];
      if (label === 0xf9) delay = gif[p + 2]! | (gif[p + 3]! << 8);
      subBlocks();
    } else if (kind === 0x2c) {
      p += 9;
      const min = gif[p++]!;
      const data = subBlocks();
      frames.push({ delay, indices: unlzw(data, min) });
    } else throw new Error(`bad block ${kind}`);
  }
  return { width, height, frames };
}

export function unlzw(data: number[], min: number): number[] {
  const clear = 1 << min;
  const eoi = clear + 1;
  let size = min + 1;
  let dict: number[][] = [];
  const reset = () => {
    dict = Array.from({ length: clear }, (_, i) => [i]);
    dict.push([], []);
    size = min + 1;
  };
  reset();
  const out: number[] = [];
  let bitPos = 0;
  const read = () => {
    let code = 0;
    for (let i = 0; i < size; i++, bitPos++)
      code |= ((data[bitPos >> 3]! >> (bitPos & 7)) & 1) << i;
    return code;
  };
  let prev: number[] | null = null;
  for (;;) {
    const code = read();
    if (code === clear) {
      reset();
      prev = null;
      continue;
    }
    if (code === eoi) break;
    let entry: number[];
    if (code < dict.length) entry = dict[code]!;
    else if (prev) entry = [...prev, prev[0]!];
    else throw new Error('bad code');
    out.push(...entry);
    if (prev) dict.push([...prev, entry[0]!]);
    prev = entry;
    if (dict.length === 1 << size && size < 12) size++;
  }
  return out;
}
