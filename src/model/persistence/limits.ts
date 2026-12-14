/** Limits applied to every Circuit loaded from outside (file, share link, saved data). */
export const LIMITS = {
  maxComponents: 2_000,
  maxWires: 2_000,
  maxBoards: 100,
  /** Solder joints and bridges (#104). */
  maxJoints: 4_000,
  maxBridges: 4_000,
  /** Track cuts on stripboards (#268). */
  maxCuts: 4_000,
  maxBendPoints: 200,
  maxSettings: 50,
  maxPinsPerPlacement: 100,
  maxStringLength: 200,
  /** A microcontroller program's source text (#99), in characters. */
  maxProgramLength: 20_000,
  /** Value chips on one microcontroller's Program (#251). */
  maxValueChips: 32,
  /** Files in one Program, the entry file included (ADR-0083, version 8). */
  maxProgramFiles: 16,
  /** A Program file's name, e.g. `mylib.py`. */
  maxProgramFileName: 40,
  /** |x|, |y| and |z| of any position, in millimetres. */
  maxCoordinate: 100_000,
  /** Largest JSON file we will import. */
  maxFileBytes: 2 * 1024 * 1024,
  /** Largest decompressed share-link payload, to stop decompression bombs. */
  maxDecompressedBytes: 2 * 1024 * 1024,
  /** Longest share URL we produce; longer Circuits should be exported as JSON. */
  maxShareUrlLength: 8_000,
} as const;
