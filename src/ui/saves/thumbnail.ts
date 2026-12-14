import { bench } from '../bench/benchState.svelte';

export const THUMBNAIL_WIDTH = 160;
export const THUMBNAIL_HEIGHT = 100;

function nextFrame(): Promise<void> {
  return new Promise((resolve) => {
    // rAF doesn't run in a hidden tab: don't wait for it forever.
    const timer = setTimeout(resolve, 250);
    requestAnimationFrame(() => {
      clearTimeout(timer);
      resolve();
    });
  });
}

/**
 * A small PNG of the Bench as it looks now, for the named saves list (#114).
 * Best effort: undefined when there is no Bench (not opened yet, no WebGL) or
 * the picture can't be read back.
 */
export async function benchThumbnail(): Promise<string | undefined> {
  const controller = bench.controller;
  const source = controller?.canvas;
  if (!controller || !source || source.width === 0 || source.height === 0) return undefined;
  try {
    // Render a fresh frame and copy it in the same frame, before the drawing buffer is cleared.
    controller.invalidate();
    await nextFrame();
    const canvas = document.createElement('canvas');
    canvas.width = THUMBNAIL_WIDTH;
    canvas.height = THUMBNAIL_HEIGHT;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;
    // Crop the middle of the Bench to the thumbnail's aspect ratio.
    const aspect = THUMBNAIL_WIDTH / THUMBNAIL_HEIGHT;
    const sw = Math.min(source.width, source.height * aspect);
    const sh = sw / aspect;
    ctx.drawImage(
      source,
      (source.width - sw) / 2,
      (source.height - sh) / 2,
      sw,
      sh,
      0,
      0,
      THUMBNAIL_WIDTH,
      THUMBNAIL_HEIGHT,
    );
    const pixels = ctx.getImageData(0, 0, THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT).data;
    // A cleared buffer reads back as one flat colour: no picture is better than a blank one.
    let flat = true;
    for (let i = 4; i < pixels.length && flat; i++) if (pixels[i] !== pixels[i % 4]) flat = false;
    return flat ? undefined : canvas.toDataURL('image/png');
  } catch {
    return undefined;
  }
}
