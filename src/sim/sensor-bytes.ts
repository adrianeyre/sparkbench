/** I2C and byte helpers for the #282 sensor libraries. */

/** What the sensor libraries need from the board's `Wire`. */
export interface MotionWire {
  /** `Wire.begin()`, as the Adafruit libraries and `QMC5883LCompass.init()` call it. */
  begin(): void;
  /** Whether the Program (or a library) has called `Wire.begin()`. */
  begun(): boolean;
  /** A write transaction: 0 sent, 2 nobody answered, 4 the bus failed. */
  write(address: number, bytes: readonly number[], time: number): number;
  /** A read transaction: the bytes, none if nothing answered. */
  read(address: number, count: number, time: number): number[];
}

/** A signed 16-bit value from two bytes. */
export const signed16 = (hi: number, lo: number) => {
  const v = ((hi & 0xff) << 8) | (lo & 0xff);
  return v >= 0x8000 ? v - 0x10000 : v;
};
