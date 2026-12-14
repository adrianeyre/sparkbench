/**
 * Screenshot (PNG) and short GIF recording of the Bench (#111, PRD WB-13).
 * Everything happens in the browser: the scene is rendered into an image, encoded
 * here and downloaded. Nothing is uploaded.
 */
import { GIF_LIMITS, GifEncoder, recordingSize } from './gif';

/** What capture needs from the Bench's scene controller. */
export interface CaptureSource {
  readonly canvas: HTMLCanvasElement;
  captureImage(
    width?: number,
    height?: number,
  ): Promise<{ width: number; height: number; data: Uint8ClampedArray }>;
}

/** e.g. sparkbench-2026-12-08-104512.png */
export function captureFileName(date: Date, extension: 'png' | 'gif'): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  const time = `${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
  return `sparkbench-${day}-${time}.${extension}`;
}

function download(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Saves the current Bench view as a PNG the size of the canvas. */
export async function saveScreenshot(source: CaptureSource): Promise<void> {
  const image = await source.captureImage();
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('No 2D canvas');
  context.putImageData(
    new ImageData(new Uint8ClampedArray(image.data), image.width, image.height),
    0,
    0,
  );
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('PNG encoding failed');
  // eslint-disable-next-line svelte/prefer-svelte-reactivity -- a one-off timestamp, not state
  download(blob, captureFileName(new Date(), 'png'));
}

/** Records the Bench as an animated GIF, capped at GIF_LIMITS (duration, frame rate, width, bytes). */
class GifRecording {
  recording = $state(false);
  /** Seconds recorded so far, for the button's progress text. */
  elapsed = $state(0);
  #stop: (() => void) | null = null;

  /** Starts recording; resolves when the GIF has been downloaded (on stop or at a limit). */
  async start(source: CaptureSource): Promise<void> {
    if (this.recording) return;
    this.recording = true;
    this.elapsed = 0;
    const { width, height } = recordingSize(source.canvas.width, source.canvas.height);
    const encoder = new GifEncoder(width, height, GIF_LIMITS.maxBytes);
    const maxFrames = GIF_LIMITS.maxSeconds * GIF_LIMITS.fps;
    const interval = 1000 / GIF_LIMITS.fps;
    let stopped = false;
    const stopped$ = new Promise<void>((resolve) => {
      this.#stop = () => {
        stopped = true;
        resolve();
      };
    });
    try {
      const start = performance.now();
      const limitMs = GIF_LIMITS.maxSeconds * 1000;
      /** Time on the recording's clock, in whole hundredths of a second (the GIF's unit), as ms. */
      const clock = () => Math.min(limitMs, Math.round((performance.now() - start) / 10) * 10);
      let previous: { data: Uint8ClampedArray; at: number } | null = null;
      for (let frame = 0; frame < maxFrames && !stopped; frame++) {
        const wait = start + frame * interval - performance.now();
        if (wait > 0) await Promise.race([new Promise((r) => setTimeout(r, wait)), stopped$]);
        // Leave room for the last frame's minimum delay (20 ms) inside the limit.
        if (stopped || clock() >= limitMs - 20) break;
        const image = await source.captureImage(width, height);
        const at = Math.min(clock(), limitMs - 20);
        // Each frame is shown until the next one was taken, so the delays add up to the recording time.
        if (previous && !encoder.addFrame(previous.data, at - previous.at)) {
          previous = null;
          break;
        }
        previous = { data: image.data, at };
        this.elapsed = at / 1000;
      }
      // The last frame is shown for one frame interval, never past the time limit.
      if (previous) encoder.addFrame(previous.data, Math.min(interval, limitMs - previous.at));
      if (encoder.frameCount > 0) {
        const bytes = encoder.finish();
        download(new Blob([bytes], { type: 'image/gif' }), captureFileName(new Date(), 'gif'));
      }
    } finally {
      this.#stop = null;
      this.recording = false;
    }
  }

  stop(): void {
    this.#stop?.();
  }
}

export const gifRecording = new GifRecording();
