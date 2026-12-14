import { describe, expect, it } from 'vitest';
import { downloadName, fileBytes, fileText, lineCount } from './sd-card-files';

/** The SD card panel's helpers (#248). */

describe('SD card panel helpers (#248)', () => {
  it('reads a file’s bytes as UTF-8 text', () => {
    // "°C" as UTF-8 bytes, one character each.
    const data = 't=21.5Â°C\n';
    expect(fileText(data)).toBe('t=21.5°C\n');
    expect([...fileBytes('Aÿ')]).toEqual([65, 255]);
  });

  it('downloads under the file’s own name', () => {
    expect(downloadName('logs/2026/temp.csv')).toBe('temp.csv');
    expect(downloadName('LOG.TXT')).toBe('LOG.TXT');
    expect(downloadName('logs/')).toBe('file.txt');
  });

  it('counts lines, with or without a last line ending', () => {
    expect(lineCount('')).toBe(0);
    expect(lineCount('a\nb\n')).toBe(2);
    expect(lineCount('a\r\nb')).toBe(2);
  });
});
