import { describe, expect, it } from 'vitest';
import { compileProgram } from './compiler';

/**
 * The Arduino SD library in the C subset (#248, ADR-0107): `SD.open` gives a
 * `File` object, which a declaration or an assignment takes, and a `File`
 * tests true when it opened.
 */

const errorOf = (source: string) => {
  const r = compileProgram(source);
  return r.ok ? undefined : r.errors[0];
};

const sketch = (top: string, setup: string) =>
  `#include <SPI.h>\n#include <SD.h>\n${top}\nvoid setup() {\n${setup}\n}\nvoid loop() {}\n`;

describe('SD and File (#248)', () => {
  it('compiles File from SD.open, reassigned, tested and read', () => {
    const r = compileProgram(
      sketch(
        // Not `log`: math.h's log() has that name, as avr-gcc says too (#239).
        'File logFile;',
        `SD.begin(4);
  logFile = SD.open("a.txt", FILE_WRITE);
  if (logFile) { logFile.println(1.5); logFile.close(); }
  File f = SD.open("a.txt");
  while (f && f.available()) { Serial.write(f.read()); }
  File dir = SD.open("/");
  File next = dir.openNextFile();
  if (!next) Serial.println(next.name());`,
      ),
    );
    expect(r.ok).toBe(true);
  });

  it('a File can’t be made from a number', () => {
    expect(errorOf(sketch('', 'File f = 3;'))).toMatchObject({ code: 'typeMismatch' });
    expect(errorOf(sketch('File f;', 'f = 3;'))).toMatchObject({ code: 'notAssignable' });
    expect(errorOf(sketch('File f;', 'f = SD.exists("a");'))).toMatchObject({
      code: 'typeMismatch',
    });
  });

  it('needs its #include', () => {
    expect(errorOf('File f;\nvoid setup() {}\nvoid loop() {}\n')).toMatchObject({
      code: 'libraryNotIncluded',
    });
  });
});
