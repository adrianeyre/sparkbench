/**
 * The SD card panel's words for a card's files (#248): framework-free, so it
 * is tested in Node. A file's bytes come one character per byte; the panel
 * shows them as UTF-8 text and downloads them byte for byte.
 */

/** A file's bytes as numbers (0–255). */
export function fileBytes(data: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(data, (c) => c.charCodeAt(0) & 0xff);
}

/** A file's bytes as text, read as UTF-8 (what both C and Python write). */
export function fileText(data: string): string {
  return new TextDecoder().decode(fileBytes(data));
}

/** A path's bytes as text (Python writes names as UTF-8). */
export const pathText = fileText;

/** The name to download a file as: its own name, without its folders. */
export function downloadName(path: string): string {
  const text = pathText(path);
  return text.slice(text.lastIndexOf('/') + 1) || 'file.txt';
}

/** How many lines a file has: a last line without a line ending counts too. */
export function lineCount(data: string): number {
  if (data === '') return 0;
  const lines = data.split('\n');
  return lines.at(-1) === '' ? lines.length - 1 : lines.length;
}
